"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BrowserQRCodeReader, IScannerControls } from "@zxing/browser";
import { Camera, CameraOff, SwitchCamera, Zap, ZapOff } from "lucide-react";

interface Props {
    /** Fired once per accepted decode. The parent decides what to do with the code. */
    onDecode: (code: string) => void;
    /**
     * Suppress repeat decodes while the parent shows a result. A QR sitting in
     * frame decodes ~10x/second, which would otherwise hammer the API and make
     * every ticket look like a duplicate of itself.
     */
    paused?: boolean;
}

/**
 * Ignore a repeat of the same code for this long. Counted from the last decode
 * or from the moment a result is dismissed, whichever is later — long enough to
 * move the scanned ticket out of frame and the next one in.
 */
const REPEAT_COOLDOWN_MS = 3000;

const CAMERA_KEY = "gate_camera";

const SIZE = { width: { ideal: 1280 }, height: { ideal: 720 } };

/**
 * Android Chrome labels cameras "camera2 <n>, facing back". Phones with several
 * back lenses (most Samsungs) can hand "environment" a depth or macro lens that
 * shows only black; the main lens is the lowest-numbered back camera.
 */
function mainBackCamera(cams: MediaDeviceInfo[]): MediaDeviceInfo | undefined {
    const back = cams
        .map((d) => ({ d, m: /camera2 (\d+), facing back/i.exec(d.label) }))
        .filter((x) => x.m)
        .sort((a, b) => Number(a.m![1]) - Number(b.m![1]));
    return back[0]?.d;
}

/** How often to look for a QR in the camera picture. */
const SCAN_EVERY_MS = 100;

type NativeDetector = { detect: (src: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

/**
 * The phone's own QR reader (Chrome and Samsung Internet on Android). It runs
 * in native code and is much faster than decoding in JavaScript; null where the
 * browser has none (iPhone Safari), and zxing does the work alone.
 */
async function nativeQrDetector(): Promise<NativeDetector | null> {
    const BD = (globalThis as unknown as {
        BarcodeDetector?: {
            new (opts: { formats: string[] }): NativeDetector;
            getSupportedFormats?: () => Promise<string[]>;
        };
    }).BarcodeDetector;
    if (!BD) return null;
    try {
        const formats = (await BD.getSupportedFormats?.()) ?? [];
        return formats.includes("qr_code") ? new BD({ formats: ["qr_code"] }) : null;
    } catch {
        return null;
    }
}

export default function QrScanner({ onDecode, paused = false }: Props) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const controlsRef = useRef<IScannerControls | null>(null);
    const lastRef = useRef<{ code: string; at: number }>({ code: "", at: 0 });
    // Read inside the decode callback, which closes over its first render.
    const pausedRef = useRef(paused);
    // The parent's handler changes after every scan; reading it through a ref
    // keeps the camera running instead of restarting it each time.
    const onDecodeRef = useRef(onDecode);
    useEffect(() => {
        onDecodeRef.current = onDecode;
    }, [onDecode]);

    const [error, setError] = useState("");
    const [starting, setStarting] = useState(true);
    const [torchOn, setTorchOn] = useState(false);
    const [torchAvailable, setTorchAvailable] = useState(false);
    // "" = not chosen yet: use the saved camera, else let the phone pick.
    const [deviceId, setDeviceId] = useState("");
    const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
    const [activeId, setActiveId] = useState("");

    useEffect(() => {
        pausedRef.current = paused;
        // Un-pausing means the operator just dismissed a result. Restart the
        // repeat cooldown from now, or the ticket still sitting in frame decodes
        // again immediately and reads back as a duplicate of itself.
        if (!paused) lastRef.current.at = Date.now();
    }, [paused]);

    const handleResult = useCallback((text: string) => {
        if (pausedRef.current) return;
        const now = Date.now();
        const { code, at } = lastRef.current;
        if (text === code && now - at < REPEAT_COOLDOWN_MS) return;
        lastRef.current = { code: text, at: now };
        onDecodeRef.current(text);
    }, []);

    useEffect(() => {
        let cancelled = false;
        let nativeTimer: ReturnType<typeof setTimeout> | undefined;

        (async () => {
            try {
                const native = await nativeQrDetector();
                if (cancelled) return;
                // With the native reader doing the fast work, zxing only runs as
                // a slow backup; without it, zxing looks every SCAN_EVERY_MS.
                const reader = new BrowserQRCodeReader(undefined, {
                    delayBetweenScanAttempts: native ? 1000 : SCAN_EVERY_MS,
                    delayBetweenScanSuccess: 300,
                });
                const open = (video: MediaTrackConstraints) =>
                    reader.decodeFromConstraints({ video }, videoRef.current!, (result) => {
                        if (result) handleResult(result.getText());
                    });

                const chosen = deviceId || localStorage.getItem(CAMERA_KEY) || "";
                const byFacing = { facingMode: { ideal: "environment" }, ...SIZE };
                let controls: IScannerControls;
                if (chosen) {
                    try {
                        controls = await open({ deviceId: { exact: chosen }, ...SIZE });
                    } catch {
                        // The saved camera is gone or busy: fall back to the phone's pick.
                        localStorage.removeItem(CAMERA_KEY);
                        controls = await open(byFacing);
                    }
                } else {
                    controls = await open(byFacing);
                }

                if (cancelled) {
                    controls.stop();
                    return;
                }
                controlsRef.current = controls;
                setStarting(false);

                if (native) {
                    const tick = async () => {
                        if (cancelled) return;
                        const v = videoRef.current;
                        if (v && v.readyState >= 2 && !pausedRef.current) {
                            try {
                                const found = await native.detect(v);
                                if (found[0]?.rawValue) handleResult(found[0].rawValue);
                            } catch {
                                // A frame that could not be read; try the next one.
                            }
                        }
                        if (!cancelled) nativeTimer = setTimeout(tick, SCAN_EVERY_MS);
                    };
                    void tick();
                }

                const track = (videoRef.current?.srcObject as MediaStream | null)
                    ?.getVideoTracks?.()[0];
                const current = track?.getSettings?.().deviceId || "";
                setActiveId(current);

                // Camera names are only readable once permission is granted.
                const cams = (await navigator.mediaDevices.enumerateDevices()).filter(
                    (d) => d.kind === "videoinput"
                );
                if (cancelled) return;
                setCameras(cams);

                if (!chosen) {
                    const main = mainBackCamera(cams);
                    if (main && current && main.deviceId !== current) {
                        setStarting(true);
                        setDeviceId(main.deviceId); // restarts on the main lens
                        return;
                    }
                }

                // Torch matters at an outdoor gate after dark. Chrome on Android
                // exposes it; iOS Safari does not, so this stays hidden there.
                const caps = track?.getCapabilities?.() as
                    | (MediaTrackCapabilities & { torch?: boolean })
                    | undefined;
                if (caps?.torch) setTorchAvailable(true);
            } catch (err: unknown) {
                if (cancelled) return;
                const name = (err as { name?: string })?.name;
                setStarting(false);
                if (name === "NotAllowedError") {
                    setError(
                        "Camera permission was blocked. Allow camera access in your browser settings, then reload."
                    );
                } else if (name === "NotFoundError") {
                    setError("No camera found on this device.");
                } else if (name === "NotReadableError") {
                    setError("The camera is busy. Close other apps using the camera, then reload.");
                } else {
                    setError(
                        "Could not start the camera. On phones this needs HTTPS — use the deployed site, not an http:// address."
                    );
                }
            }
        })();

        return () => {
            cancelled = true;
            clearTimeout(nativeTimer);
            controlsRef.current?.stop();
            controlsRef.current = null;
        };
    }, [handleResult, deviceId]);

    const switchCamera = () => {
        if (cameras.length < 2) return;
        const idx = cameras.findIndex((c) => c.deviceId === activeId);
        const next = cameras[(idx + 1) % cameras.length];
        localStorage.setItem(CAMERA_KEY, next.deviceId);
        setStarting(true);
        setTorchOn(false);
        setTorchAvailable(false);
        setDeviceId(next.deviceId);
    };

    const cameraNumber = Math.max(cameras.findIndex((c) => c.deviceId === activeId), 0) + 1;

    const toggleTorch = async () => {
        const track = (videoRef.current?.srcObject as MediaStream | null)
            ?.getVideoTracks?.()[0];
        if (!track) return;
        try {
            const next = !torchOn;
            await track.applyConstraints({
                advanced: [{ torch: next } as MediaTrackConstraintSet & { torch: boolean }],
            });
            setTorchOn(next);
        } catch {
            setTorchAvailable(false);
        }
    };

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center gap-3 rounded-[20px] bg-[#0F3A52] p-8 text-center">
                <CameraOff className="h-10 w-10 text-red-400" />
                <p className="max-w-xs text-sm text-[#C9D4DC]">{error}</p>
                <p className="text-xs text-[#C9D4DC]">
                    You can still check tickets in using the code entry below.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        localStorage.removeItem(CAMERA_KEY);
                        window.location.reload();
                    }}
                    className="rounded-xl border border-[#3B5B6E] px-4 py-2 text-sm font-semibold text-white"
                >
                    Try the camera again
                </button>
            </div>
        );
    }

    return (
        <div className="relative overflow-hidden rounded-[20px] bg-[#111111]">
            <video
                ref={videoRef}
                className="aspect-[4/3] w-full object-cover"
                muted
                playsInline
            />

            {/* Framing guide — gives the operator something to aim with. */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="relative h-48 w-48">
                    {[
                        "left-0 top-0 border-l-4 border-t-4 rounded-tl-lg",
                        "right-0 top-0 border-r-4 border-t-4 rounded-tr-lg",
                        "left-0 bottom-0 border-b-4 border-l-4 rounded-bl-lg",
                        "right-0 bottom-0 border-b-4 border-r-4 rounded-br-lg",
                    ].map((cls) => (
                        <span key={cls} className={`absolute h-8 w-8 border-[#F39C12] ${cls}`} />
                    ))}
                </div>
            </div>

            {starting && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/80">
                    <Camera className="h-8 w-8 animate-pulse text-white" />
                    <p className="text-sm text-slate-300">Starting camera…</p>
                </div>
            )}

            {torchAvailable && (
                <button
                    type="button"
                    onClick={toggleTorch}
                    aria-label={torchOn ? "Turn torch off" : "Turn torch on"}
                    className="absolute bottom-3 right-3 rounded-full bg-white/15 p-3 backdrop-blur transition hover:bg-white/25"
                >
                    {torchOn ? (
                        <ZapOff className="h-5 w-5 text-white" />
                    ) : (
                        <Zap className="h-5 w-5 text-white" />
                    )}
                </button>
            )}

            {cameras.length > 1 && !starting && (
                <button
                    type="button"
                    onClick={switchCamera}
                    className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25"
                >
                    <SwitchCamera className="h-4 w-4" /> Switch camera ({cameraNumber}/{cameras.length})
                </button>
            )}
        </div>
    );
}

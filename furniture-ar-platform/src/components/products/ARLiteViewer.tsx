
"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

interface ARLiteViewerProps {
    modelUrl: string;
    productName?: string;
    onClose: () => void;
}

export default function ARLiteViewer({
    modelUrl,
    productName = "Furniture",
    onClose,
}: ARLiteViewerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const modelRef = useRef<THREE.Group | null>(null);
    const pointersRef = useRef(new Map<number, { x: number; y: number }>());
    const previousPinchRef = useRef<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const pointers = pointersRef.current;

        if (!video || !canvas || !modelUrl) return;
        const videoElement = video;
        const canvasElement = canvas;

        let stream: MediaStream | null = null;
        let renderer: THREE.WebGLRenderer | null = null;
        let disposed = false;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            45,
            window.innerWidth / window.innerHeight,
            0.1,
            100
        );

        camera.position.set(0, 0, 0);

        const ambientLight = new THREE.AmbientLight(0xffffff, 2);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(
            0xffffff,
            2
        );

        directionalLight.position.set(2, 4, 5);
        scene.add(directionalLight);

        async function startARLite() {
            try {
                // Start mobile camera
                stream = await navigator.mediaDevices.getUserMedia({
                    audio: false,
                    video: {
                        facingMode: "environment",
                        width: { ideal: 640 },
                        height: { ideal: 480 },
                    },
                });

                if (disposed) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }

                videoElement.srcObject = stream;
                await videoElement.play();

                if (disposed) return;

                // Create lightweight WebGL renderer
                renderer = new THREE.WebGLRenderer({
                    canvas: canvasElement,
                    alpha: true,
                    antialias: false,
                    powerPreference: "low-power",
                });

                renderer.setPixelRatio(
                    Math.min(window.devicePixelRatio, 1)
                );

                renderer.setSize(
                    window.innerWidth,
                    window.innerHeight
                );

                renderer.setClearColor(0x000000, 0);

                renderer.outputColorSpace = THREE.SRGBColorSpace;

                // Load furniture GLB
                const loader = new GLTFLoader();

                loader.load(
                    modelUrl,
                    (gltf) => {
                        if (disposed) return;

                        const model = gltf.scene;

                        const box = new THREE.Box3().setFromObject(model);
                        const center = box.getCenter(new THREE.Vector3());
                        const size = box.getSize(new THREE.Vector3());

                        const maxDimension = Math.max(
                            size.x,
                            size.y,
                            size.z
                        );

                        if (maxDimension > 0) {
                            model.scale.setScalar(1.2 / maxDimension);
                        }

                        model.position.sub(center);
                        model.position.z -= 3.5;

                        scene.add(model);
                        modelRef.current = model;

                        setLoading(false);
                    },
                    undefined,
                    () => {
                        if (!disposed) {
                            setError("Unable to load the furniture model.");
                            setLoading(false);
                        }
                    }
                );

                // Keep rendering
                renderer.setAnimationLoop(() => {
                    renderer?.render(scene, camera);
                });

                // Handle screen resize
                const handleResize = () => {
                    if (!renderer) return;

                    camera.aspect =
                        window.innerWidth / window.innerHeight;

                    camera.updateProjectionMatrix();

                    renderer.setSize(
                        window.innerWidth,
                        window.innerHeight
                    );
                };

                window.addEventListener("resize", handleResize);

                cleanupResize = () => {
                    window.removeEventListener("resize", handleResize);
                };
            } catch {
                if (!disposed) {
                    setError(
                        "Camera could not start. Please allow camera permission and use HTTPS."
                    );
                    setLoading(false);
                }
            }
        }

        let cleanupResize = () => { };

        void startARLite();

        return () => {
            disposed = true;

            cleanupResize();

            renderer?.setAnimationLoop(null);
            renderer?.dispose();

            stream?.getTracks().forEach((track) => track.stop());

            videoElement.pause();
            videoElement.srcObject = null

            modelRef.current = null;
            pointers.clear();
            previousPinchRef.current = null;
        };
    }, [modelUrl]);

    // Handle finger movement and pinch resizing
    const handlePointerDown = (
        event: React.PointerEvent<HTMLCanvasElement>
    ) => {
        event.currentTarget.setPointerCapture(event.pointerId);

        pointersRef.current.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
        });

        if (pointersRef.current.size === 2) {
            const points = Array.from(pointersRef.current.values());

            previousPinchRef.current = Math.hypot(
                points[1].x - points[0].x,
                points[1].y - points[0].y
            );
        }
    };

    const handlePointerMove = (
        event: React.PointerEvent<HTMLCanvasElement>
    ) => {
        const pointers = pointersRef.current;

        if (!pointers.has(event.pointerId)) return;

        const previous = pointers.get(event.pointerId)!;

        const dx = event.clientX - previous.x;
        const dy = event.clientY - previous.y;

        pointers.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
        });

        const model = modelRef.current;

        if (!model) return;

        if (pointers.size === 2) {
            const points = Array.from(pointers.values());

            const distance = Math.hypot(
                points[1].x - points[0].x,
                points[1].y - points[0].y
            );

            if (previousPinchRef.current !== null) {
                const ratio = distance / previousPinchRef.current;

                const nextScale = THREE.MathUtils.clamp(
                    model.scale.x * ratio,
                    0.15,
                    4
                );

                model.scale.setScalar(nextScale);
            }

            previousPinchRef.current = distance;
        } else {
            model.position.x += dx * 0.005;
            model.position.y -= dy * 0.005;
        }
    };

    const handlePointerUp = (
        event: React.PointerEvent<HTMLCanvasElement>
    ) => {
        pointersRef.current.delete(event.pointerId);

        previousPinchRef.current = null;
    };

    const rotateModel = (direction: number) => {
        if (modelRef.current) {
            modelRef.current.rotation.y += direction * 0.25;
        }
    };

    const tiltModel = (direction: number) => {
        if (modelRef.current) {
            modelRef.current.rotation.x += direction * 0.15;

            modelRef.current.rotation.x = THREE.MathUtils.clamp(
                modelRef.current.rotation.x,
                -0.8,
                0.8
            );
        }
    };

    return (
        <div className="fixed inset-0 z-[100] overflow-hidden bg-black">

            {/* Camera Background */}
            <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="absolute inset-0 h-full w-full object-cover"
            />

            {/* Transparent 3D Canvas */}
            <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="absolute inset-0 h-full w-full touch-none"
            />

            {/* Header */}
            <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-5 text-white">
                <div>
                    <p className="text-sm font-semibold">
                        AR Lite
                    </p>
                    <p className="text-xs text-white/70">
                        {productName}
                    </p>
                </div>

                <button
                    onClick={onClose}
                    className="rounded-full bg-white/20 px-4 py-2 text-sm backdrop-blur"
                >
                    Close ✕
                </button>
            </div>

            {/* Loading */}
            {loading && !error && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 text-white">
                    Preparing your furniture...
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-black/90 p-6 text-center text-white">
                    <p className="text-lg font-semibold">
                        AR Lite Unavailable
                    </p>

                    <p className="text-sm text-white/70">
                        {error}
                    </p>

                    <button
                        onClick={onClose}
                        className="rounded-full bg-white px-6 py-3 font-semibold text-black"
                    >
                        Back to Product
                    </button>
                </div>
            )}

            {/* Controls */}
            {!loading && !error && (
                <div className="absolute bottom-8 left-0 right-0 z-20 flex flex-col items-center gap-4">

                    <p className="rounded-full bg-black/60 px-4 py-2 text-xs text-white backdrop-blur">
                        Drag to move • Pinch to resize
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-3">

                        <button
                            onClick={() => rotateModel(-1)}
                            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            ↶ Left
                        </button>

                        <button
                            onClick={() => rotateModel(1)}
                            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            Right ↷
                        </button>

                    </div>

                    <div className="flex items-center gap-3">

                        <button
                            onClick={() => tiltModel(-1)}
                            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            ↓ Tilt Down
                        </button>

                        <button
                            onClick={() => tiltModel(1)}
                            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            ↑ Tilt Up
                        </button>

                    </div>
                </div>
            )}
        </div>
    );
}

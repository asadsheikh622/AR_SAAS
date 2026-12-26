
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
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

    const cameraTargetRef = useRef(
        new THREE.Vector3(0, 0, -3.5)
    );

    const initialCameraPosition = useRef<THREE.Vector3 | null>(null);
    const initialModelState = useRef<{
        position: THREE.Vector3;
        scale: THREE.Vector3;
        rotation: THREE.Euler;
    } | null>(null);


    const pointersRef = useRef(new Map<number, { x: number; y: number }>());
    const previousPinchRef = useRef<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const pointers = pointersRef.current;
        const initialCameraTarget = cameraTargetRef.current;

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

        const cameraTarget = new THREE.Vector3(0, 0, -3.5);

        camera.lookAt(cameraTarget);

        cameraRef.current = camera;
        cameraTargetRef.current.copy(cameraTarget);

        initialCameraPosition.current = camera.position.clone();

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

                        const modelScale =
                            maxDimension > 0 ? 1.2 / maxDimension : 1;

                        model.scale.setScalar(modelScale);

                        // Correctly center the scaled furniture model
                        model.position.copy(center).multiplyScalar(-modelScale);

                        model.position.z -= 3.5;

                        initialModelState.current = {
                            position: model.position.clone(),
                            scale: model.scale.clone(),
                            rotation: model.rotation.clone(),
                        };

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
            initialModelState.current = null;

            cameraRef.current = null;
            initialCameraPosition.current = null;

            initialCameraTarget.set(0, 0, -3.5);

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

        if (pointers.size === 2) {
            if (!model) return;

            const points = Array.from(pointers.values());

            const distance = Math.hypot(
                points[1].x - points[0].x,
                points[1].y - points[0].y
            );

            if (previousPinchRef.current !== null) {
                const ratio = distance / previousPinchRef.current;

                const initialScale = initialModelState.current?.scale.x ?? 1;

                const currentScale = model.scale.x / initialScale;

                const nextScale = THREE.MathUtils.clamp(
                    currentScale * ratio,
                    0.15,
                    4
                );

                model.scale.setScalar(initialScale * nextScale);
            }

            previousPinchRef.current = distance;
        } else {
            const camera = cameraRef.current;

            if (!camera) return;

            const target = cameraTargetRef.current;

            const offset = camera.position.clone().sub(target);

            const spherical = new THREE.Spherical().setFromVector3(offset);

            spherical.theta -= dx * 0.0035;
            spherical.phi -= dy * 0.0035;

            spherical.phi = THREE.MathUtils.clamp(
                spherical.phi,
                0.2,
                Math.PI - 0.2
            );

            camera.position
                .copy(target)
                .add(new THREE.Vector3().setFromSpherical(spherical));

            camera.lookAt(target);
        }
    };

    const handlePointerUp = (
        event: React.PointerEvent<HTMLCanvasElement>
    ) => {
        pointersRef.current.delete(event.pointerId);

        previousPinchRef.current = null;
    };

    const rotateView = (direction: number) => {
        const camera = cameraRef.current;
        if (!camera) return;

        const target = cameraTargetRef.current;

        const offset = camera.position.clone().sub(target);

        const spherical = new THREE.Spherical().setFromVector3(offset);

        spherical.theta += direction * 0.25;

        camera.position
            .copy(target)
            .add(new THREE.Vector3().setFromSpherical(spherical));

        camera.lookAt(target);
    };

    const moveModel = (
        direction: "left" | "right" | "up" | "down" | "forward" | "backward"
    ) => {
        const model = modelRef.current;
        const camera = cameraRef.current;

        if (!model || !camera) return;

        const step = 0.1;

        const right = new THREE.Vector3(1, 0, 0)
            .applyQuaternion(camera.quaternion)
            .normalize();

        const up = new THREE.Vector3(0, 1, 0)
            .applyQuaternion(camera.quaternion)
            .normalize();

        const forward = new THREE.Vector3(0, 0, -1)
            .applyQuaternion(camera.quaternion)
            .normalize();

        switch (direction) {
            case "left":
                model.position.addScaledVector(right, -step);
                break;

            case "right":
                model.position.addScaledVector(right, step);
                break;

            case "up":
                model.position.addScaledVector(up, step);
                break;

            case "down":
                model.position.addScaledVector(up, -step);
                break;

            case "forward":
                model.position.addScaledVector(forward, step);
                break;

            case "backward":
                model.position.addScaledVector(forward, -step);
                break;
        }
        const initialPosition = initialModelState.current?.position;

        if (initialPosition) {
            model.position.x = THREE.MathUtils.clamp(
                model.position.x,
                initialPosition.x - 1.5,
                initialPosition.x + 1.5
            );

            model.position.y = THREE.MathUtils.clamp(
                model.position.y,
                initialPosition.y - 1.5,
                initialPosition.y + 1.5
            );

            model.position.z = THREE.MathUtils.clamp(
                model.position.z,
                initialPosition.z - 1.5,
                initialPosition.z + 1.5
            );
        }
    };

    const tiltView = (direction: number) => {
        const camera = cameraRef.current;
        if (!camera) return;

        const target = cameraTargetRef.current;

        const offset = camera.position.clone().sub(target);

        const spherical = new THREE.Spherical().setFromVector3(offset);

        spherical.phi -= direction * 0.15;

        spherical.phi = THREE.MathUtils.clamp(
            spherical.phi,
            0.2,
            Math.PI - 0.2
        );

        camera.position
            .copy(target)
            .add(new THREE.Vector3().setFromSpherical(spherical));

        camera.lookAt(target);
    };

    const resetView = () => {
        const model = modelRef.current;
        const initialState = initialModelState.current;
        const camera = cameraRef.current;
        const initialPosition = initialCameraPosition.current;

        if (!model || !initialState || !camera || !initialPosition) return;

        model.position.copy(initialState.position);
        model.scale.copy(initialState.scale);
        model.rotation.copy(initialState.rotation);

        camera.position.copy(initialPosition);
        camera.lookAt(cameraTargetRef.current);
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
                <div className="absolute bottom-3 left-0 right-0 z-20 flex max-h-[55vh] flex-col items-center gap-2 overflow-y-auto px-3 pb-2">
                    <p className="rounded-full bg-black/60 px-4 py-2 text-xs text-white backdrop-blur">
                        Drag to orbit • Pinch to resize
                    </p>

                    {/* Camera Rotation */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => rotateView(-1)}
                            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            ↶ Left
                        </button>

                        <button
                            onClick={() => rotateView(1)}
                            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            Right ↷
                        </button>
                    </div>

                    {/* Camera Tilt */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => tiltView(-1)}
                            className="rounded-full bg-white px-4 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            ↑ Tilt Up
                        </button>

                        <button
                            onClick={() => tiltView(1)}
                            className="rounded-full bg-white px-4 py-3 text-sm font-semibold text-black shadow-lg"
                        >
                            ↓ Tilt Down
                        </button>
                    </div>

                    {/* Furniture Movement */}
                    <div className="grid grid-cols-3 gap-2">
                        <button onClick={() => moveModel("left")} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black">← Left</button>
                        <button onClick={() => moveModel("up")} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black">↑ Up</button>
                        <button onClick={() => moveModel("right")} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black">Right →</button>
                        <button onClick={() => moveModel("backward")} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black">Back</button>
                        <button onClick={() => moveModel("down")} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black">↓ Down</button>
                        <button onClick={() => moveModel("forward")} className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black">Forward</button>
                    </div>

                    {/* Reset */}
                    <button
                        onClick={resetView}
                        className="rounded-full bg-blue-500 px-7 py-3 text-sm font-semibold text-white shadow-lg"
                    >
                        ↻ Reset View
                    </button>
                </div>
            )}
        </div>
    );
}

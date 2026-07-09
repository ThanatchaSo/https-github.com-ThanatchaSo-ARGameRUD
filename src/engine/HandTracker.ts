import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from '@mediapipe/tasks-vision';
import { GestureType, HandState } from '../types';

let handLandmarker: HandLandmarker | null = null;
let isInitializing = false;

export const initHandTracking = async () => {
  if (handLandmarker || isInitializing) return;
  isInitializing = true;
  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );
    handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 1
    });
    console.log("HandLandmarker initialized");
  } catch (error) {
    console.error("Error initializing HandLandmarker", error);
  } finally {
    isInitializing = false;
  }
};

export const detectHand = (video: HTMLVideoElement, timestamp: number, canvasWidth: number, canvasHeight: number): HandState | null => {
  if (!handLandmarker) return null;

  const results = handLandmarker.detectForVideo(video, timestamp);
  
  if (results.landmarks && results.landmarks.length > 0) {
    const landmarks = results.landmarks[0]; // Just use first hand for simplicity
    
    // Get index finger tip approximately
    const centerX = 1 - landmarks[8].x; // Flip X because webcam is mirrored
    const centerY = landmarks[8].y;

    const gesture = determineGesture(landmarks);

    return {
      x: centerX * canvasWidth,
      y: centerY * canvasHeight,
      gesture,
      isActive: true
    };
  }

  return null;
};

const determineGesture = (landmarks: any[]): GestureType => {
  // A simple heuristic for gestures
  // Thumb: 4, Index: 8, Middle: 12, Ring: 16, Pinky: 20
  // PIPs/MCPs for comparison: Thumb(2,3), Index(6), Middle(10), Ring(14), Pinky(18)

  const isIndexExtended = landmarks[8].y < landmarks[6].y;
  const isMiddleExtended = landmarks[12].y < landmarks[10].y;
  const isRingExtended = landmarks[16].y < landmarks[14].y;
  const isPinkyExtended = landmarks[20].y < landmarks[18].y;

  const extendedFingersCount = [isIndexExtended, isMiddleExtended, isRingExtended, isPinkyExtended].filter(Boolean).length;

  // Pinch
  const pinchDist = Math.hypot(landmarks[4].x - landmarks[8].x, landmarks[4].y - landmarks[8].y);
  if (pinchDist < 0.05) return 'PINCH';

  if (extendedFingersCount === 0) return 'FIST'; // Blast
  if (extendedFingersCount >= 3) return 'OPEN_PALM'; // Shield
  if (isIndexExtended && extendedFingersCount === 1) return 'POINT';

  return 'NONE';
};

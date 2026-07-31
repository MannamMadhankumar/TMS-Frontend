export type SignalLightState = 'red' | 'yellow' | 'green';

export interface LaneStat {
  id: string;
  name: string;
  type: string;
  count: number;
  change: string; // e.g. "+2%" or "-4%"
  isPositive: boolean;
}

export interface BoundingBox {
  id: string;
  label: string;
  confidence: number; // e.g. 0.98
  type: 'suv' | 'sedan' | 'truck' | 'bus' | 'pedestrian' | 'cyclist';
  top: string;
  left: string;
  width: string;
  height: string;
  color: 'primary' | 'tertiary' | 'warning' | 'error';
}

export interface CameraFeed {
  id: string;
  name: string;
  fov: string;
  fps: number;
  imageUrl: string;
  status: 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';
}

export interface IntersectionData {
  id: string;
  code: string;
  region: string;
  name: string;
  currentFlowVpm: number;
  queueLengthMeters: number;
  uptimePct: number;
  latencyMs: number;
  cameras: CameraFeed[];
  lanes: LaneStat[];
  signalState: SignalLightState;
  secondsRemaining: number;
  predictedDemandNb: number; // 0 to 1
  crossTrafficEbWb: number; // 0 to 1
  co2Ppm: number;
  co2Status: 'OPTIMAL' | 'ELEVATED' | 'HIGH';
  noiseDb: number;
  noiseStatus: 'OPTIMAL' | 'ELEVATED' | 'CRITICAL';
  emergencyStatus: 'INACTIVE' | 'STANDBY' | 'ACTIVE_PREEMPT';
  isManualOverride: boolean;
}

export interface EventLog {
  id: string;
  timestamp: string;
  entity: string;
  eventType: string;
  aiConfidence: string;
  status: 'PROCESSED' | 'APPLIED' | 'REPORTED' | 'WARNING' | 'ALERT';
  intersectionId: string;
}

export interface EmergencyVehicle {
  id: string;
  type: 'AMBULANCE' | 'FIRE_ENGINE' | 'POLICE_CRUISER';
  code: string;
  eta: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  destination: string;
  routeIntersections: string[];
  status: 'DISPATCHED' | 'EN_ROUTE' | 'ARRIVED' | 'STANDBY';
}

export type ActiveTab = 'dashboard' | 'intersections' | 'emergency' | 'reports';
export type SubNavTab = 'health' | 'sync' | 'priority_logs';

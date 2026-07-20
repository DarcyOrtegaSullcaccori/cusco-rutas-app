export interface Driver {
  nombre: string;
  empresa: string;
  /** ID de la credencial del bus (generada por el Super Admin). */
  credencialId: string;
}

export interface Vehicle {
  nombre: string;
  tipo: string;
  placa: string;
  /** Credencial a la que está asociado este bus. */
  credencialId: string;
}

export interface DeviceLocation {
  lat: number;
  lng: number;
  direccion: string;
}

export interface RouteRecord {
  id: string;
  fecha: string;
  grupo: string;
  horaInicio: string;
  horaFin: string;
  distanciaKm: number;
  minutos: number;
  tiempoTrabajado: string;
}

export const driver: Driver = {
  nombre: 'Juan Pérez',
  empresa: 'Transportes Cusco',
  credencialId: 'TCUSCO-BUS-001',
};

export const vehicle: Vehicle = {
  nombre: 'Toyota Hiace',
  tipo: 'Minibús',
  placa: 'ABC-123',
  credencialId: 'TCUSCO-BUS-001',
};

/** Ubicación actual del dispositivo del conductor (mostrada en el mapa). */
export const currentLocation: DeviceLocation = {
  lat: -13.53195,
  lng: -71.96746,
  direccion: 'Av. La Cultura, Cusco',
};

export const routeHistory: RouteRecord[] = [
  {
    id: 'ruta_005',
    fecha: 'Hoy',
    grupo: 'JULIO 2026',
    horaInicio: '08:00',
    horaFin: '10:30',
    distanciaKm: 25,
    minutos: 150,
    tiempoTrabajado: '2 h 30 min',
  },
  {
    id: 'ruta_004',
    fecha: 'Ayer',
    grupo: 'JULIO 2026',
    horaInicio: '14:15',
    horaFin: '18:40',
    distanciaKm: 42,
    minutos: 265,
    tiempoTrabajado: '4 h 25 min',
  },
  {
    id: 'ruta_003',
    fecha: 'Martes 30',
    grupo: 'JUNIO 2026',
    horaInicio: '07:50',
    horaFin: '12:10',
    distanciaKm: 38,
    minutos: 260,
    tiempoTrabajado: '4 h 20 min',
  },
  {
    id: 'ruta_002',
    fecha: 'Lunes 29',
    grupo: 'JUNIO 2026',
    horaInicio: '09:05',
    horaFin: '11:00',
    distanciaKm: 18,
    minutos: 115,
    tiempoTrabajado: '1 h 55 min',
  },
  {
    id: 'ruta_001',
    fecha: 'Domingo 28',
    grupo: 'JUNIO 2026',
    horaInicio: '08:30',
    horaFin: '13:45',
    distanciaKm: 51,
    minutos: 315,
    tiempoTrabajado: '5 h 15 min',
  },
];

import type { SpotReservation } from '../domain/reservations';

export type SpotReservationRepository = {
  findAll(): Promise<SpotReservation[]>;
  save(reservation: SpotReservation): Promise<SpotReservation>;
  deleteByRequestId(requestId: string): Promise<void>;
};

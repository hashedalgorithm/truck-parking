import type { SpotReservation } from '../domain/reservations';
import type { SpotReservationRepository } from './spot-reservation-repository';

export class InMemorySpotReservationRepository implements SpotReservationRepository {
  private readonly store = new Map<string, SpotReservation>();

  constructor(initial: SpotReservation[] = []) {
    initial.forEach((reservation) => this.store.set(reservation.id, reservation));
  }

  async findAll(): Promise<SpotReservation[]> {
    return [...this.store.values()];
  }

  async save(reservation: SpotReservation): Promise<SpotReservation> {
    this.store.set(reservation.id, reservation);
    return reservation;
  }

  async deleteByRequestId(requestId: string): Promise<void> {
    for (const [id, reservation] of this.store) {
      if (reservation.requestId === requestId) this.store.delete(id);
    }
  }
}

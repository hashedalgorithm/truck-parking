import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { InMemorySpotReservationRepository } from '../repositories/in-memory-spot-reservation-repository';
import { seedRequests } from '../repositories/seed';
import { seedReservations } from '../repositories/seed-reservations';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingRequestService } from '../services/parking-request-service';
import { createParkingSpotService } from '../services/parking-spot-service';

const requests = new InMemoryParkingRequestRepository(seedRequests);
const reservations = new InMemorySpotReservationRepository(seedReservations);
const spots = new InMemoryParkingSpotRepository(seedSpots);

export const parkingRequestService = createParkingRequestService(requests, spots, reservations);
export const parkingSpotService = createParkingSpotService(spots, reservations);

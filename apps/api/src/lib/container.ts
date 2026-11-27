import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { InMemoryParkingSpotRepository } from '../repositories/in-memory-parking-spot-repository';
import { seedRequests } from '../repositories/seed';
import { seedSpots } from '../repositories/seed-spots';
import { createParkingRequestService } from '../services/parking-request-service';
import { createParkingSpotService } from '../services/parking-spot-service';

const requests = new InMemoryParkingRequestRepository(seedRequests);
const spots = new InMemoryParkingSpotRepository(seedSpots);

export const parkingRequestService = createParkingRequestService(requests, spots);
export const parkingSpotService = createParkingSpotService(spots, requests);

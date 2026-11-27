import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { seedRequests } from '../repositories/seed';
import { createParkingRequestService } from '../services/parking-request-service';

export const parkingRequestService = createParkingRequestService(
  new InMemoryParkingRequestRepository(seedRequests),
);

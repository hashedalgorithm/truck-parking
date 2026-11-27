import { InMemoryParkingRequestRepository } from '../repositories/in-memory-parking-request-repository';
import { seedRequests } from '../repositories/seed';
import { createParkingRequestService } from '../services/parking-request-service';

// Swap the repository here to change persistence.
export const parkingRequestService = createParkingRequestService(
  new InMemoryParkingRequestRepository(seedRequests),
);

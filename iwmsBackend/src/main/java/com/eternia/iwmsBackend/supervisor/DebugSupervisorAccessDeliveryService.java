package com.eternia.iwmsBackend.supervisor;

import org.springframework.stereotype.Service;

@Service
public class DebugSupervisorAccessDeliveryService implements SupervisorAccessDeliveryService {

    @Override
    public void deliverCredentials(SupervisorRequest request, String accessUrl) {
        // Demo mode only: credentials are returned to the UI after approval.
    }
}

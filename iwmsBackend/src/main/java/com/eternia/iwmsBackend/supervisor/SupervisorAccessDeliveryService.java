package com.eternia.iwmsBackend.supervisor;

public interface SupervisorAccessDeliveryService {
    void deliverCredentials(SupervisorRequest request, String accessUrl);
}

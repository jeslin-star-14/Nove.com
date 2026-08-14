package com.nove.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReportService {

    public byte[] generateSalesReport(String startDate, String endDate) {
        return new byte[0];
    }

    public byte[] generateSellerReport(Long sellerId, String startDate, String endDate) {
        return new byte[0];
    }

    public Object generateSellerSalesAnalytics(Long sellerId, java.time.LocalDate startDate, java.time.LocalDate endDate, String groupBy) {
        return new Object();
    }

    public byte[] generateProductReport(String startDate, String endDate) {
        return new byte[0];
    }
}

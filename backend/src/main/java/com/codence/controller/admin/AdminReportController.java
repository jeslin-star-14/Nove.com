package com.cadence.controller.admin;

import com.cadence.dto.common.ReportDto;
import com.cadence.dto.response.AnalyticsResponse;
import com.cadence.dto.response.ApiResponse;
import com.cadence.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

/**
 * Generates and exports operational reports for the admin panel: sales, seller performance,
 * and product performance, over an arbitrary date range.
 *
 * <p>The {@code /export} endpoints stream a generated file (CSV or PDF, selected via the
 * {@code format} parameter) rather than JSON, so the browser triggers a download instead of
 * rendering the response inline. Report generation itself is delegated entirely to
 * {@link ReportService}; this controller only shapes the HTTP response.</p>
 */
@RestController
@RequestMapping("/api/admin/reports")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin - Reports", description = "Sales, seller and product performance reporting")
public class AdminReportController {

    private final ReportService reportService;

    @GetMapping("/sales")
    @Operation(summary = "Get a sales summary report (orders, revenue, refunds) for a date range")
    public ResponseEntity<ApiResponse<ReportDto>> getSalesReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        ReportDto report = reportService.generateSalesReport(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Sales report generated successfully", report));
    }

    @GetMapping("/sellers-performance")
    @Operation(summary = "Get a per-seller performance report — revenue, order volume, ratings — for a date range")
    public ResponseEntity<ApiResponse<ReportDto>> getSellerPerformanceReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long sellerId) {

        ReportDto report = reportService.generateSellerPerformanceReport(startDate, endDate, sellerId);
        return ResponseEntity.ok(ApiResponse.success("Seller performance report generated successfully", report));
    }

    @GetMapping("/products-performance")
    @Operation(summary = "Get a best/worst selling products report for a date range")
    public ResponseEntity<ApiResponse<ReportDto>> getProductPerformanceReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Long categoryId) {

        ReportDto report = reportService.generateProductPerformanceReport(startDate, endDate, categoryId);
        return ResponseEntity.ok(ApiResponse.success("Product performance report generated successfully", report));
    }

    @GetMapping("/revenue-summary")
    @Operation(summary = "Get platform revenue broken down by commission, subscription fees and gross merchandise value")
    public ResponseEntity<ApiResponse<AnalyticsResponse>> getRevenueSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        AnalyticsResponse summary = reportService.generateRevenueSummary(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Revenue summary generated successfully", summary));
    }

    @GetMapping("/export")
    @Operation(summary = "Export a report as a downloadable file (CSV or PDF)")
    public ResponseEntity<ByteArrayResource> exportReport(
            @RequestParam String reportType,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "CSV") String format) {

        byte[] fileBytes = reportService.exportReport(reportType, startDate, endDate, format);
        String filename = "cadence-" + reportType.toLowerCase() + "-report."
                + (format.equalsIgnoreCase("PDF") ? "pdf" : "csv");

        MediaType mediaType = format.equalsIgnoreCase("PDF")
                ? MediaType.APPLICATION_PDF
                : MediaType.parseMediaType("text/csv");

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(filename).build().toString())
                .body(new ByteArrayResource(fileBytes));
    }
}
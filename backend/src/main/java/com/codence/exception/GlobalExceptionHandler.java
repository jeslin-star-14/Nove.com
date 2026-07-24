package com.cadence.exception;

import jakarta.validation.ConstraintViolationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Single point of translation from every exception thrown anywhere in the application into a
 * consistent {@link ErrorResponse}. No controller in the codebase should ever catch an exception
 * itself purely to format an error response — that responsibility lives here exclusively, so the
 * error shape stays uniform across all ~40 controllers.
 *
 * <p>Extends {@link ResponseEntityExceptionHandler} to override Spring MVC's own built-in
 * exception handling (malformed JSON, missing parameters, type mismatches) with the same
 * {@link ErrorResponse} shape, rather than leaking Spring's default error body format for those
 * cases.</p>
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    // ---- Domain exceptions ----

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFound(ResourceNotFoundException ex, WebRequest request) {
        return build(ErrorCode.RESOURCE_NOT_FOUND, ex.getMessage(), request, null);
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusinessException(BusinessException ex, WebRequest request) {
        return build(ex.getErrorCode(), ex.getMessage(), request, null);
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleUnauthorized(UnauthorizedException ex, WebRequest request) {
        return build(ErrorCode.ACCESS_DENIED, ex.getMessage(), request, null);
    }

    @ExceptionHandler(SubscriptionExpiredException.class)
    public ResponseEntity<ErrorResponse> handleSubscriptionExpired(SubscriptionExpiredException ex, WebRequest request) {
        return build(ErrorCode.SUBSCRIPTION_EXPIRED, ex.getMessage(), request, null);
    }

    @ExceptionHandler(FileUploadException.class)
    public ResponseEntity<ErrorResponse> handleFileUpload(FileUploadException ex, WebRequest request) {
        log.warn("File upload failed: {}", ex.getMessage());
        return build(ErrorCode.FILE_UPLOAD_FAILED, ex.getMessage(), request, null);
    }

    @ExceptionHandler(PaymentException.class)
    public ResponseEntity<ErrorResponse> handlePaymentException(PaymentException ex, WebRequest request) {
        log.error("Payment processing failed [razorpayOrderId={}]: {}", ex.getRazorpayOrderId(), ex.getMessage());
        return build(ErrorCode.PAYMENT_FAILED, ex.getMessage(), request, null);
    }

    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(ValidationException ex, WebRequest request) {
        List<ErrorResponse.FieldError> fieldErrors = ex.getFieldErrors().entrySet().stream()
                .map(entry -> ErrorResponse.FieldError.builder()
                        .field(entry.getKey())
                        .message(entry.getValue())
                        .build())
                .collect(Collectors.toList());
        return build(ErrorCode.VALIDATION_FAILED, ex.getMessage(), request, fieldErrors);
    }

    // ---- Spring Security ----

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex, WebRequest request) {
        return build(ErrorCode.ACCESS_DENIED, "You do not have permission to perform this action", request, null);
    }

    @ExceptionHandler({AuthenticationException.class, BadCredentialsException.class})
    public ResponseEntity<ErrorResponse> handleAuthenticationException(Exception ex, WebRequest request) {
        return build(ErrorCode.AUTHENTICATION_FAILED, "Invalid credentials or authentication token", request, null);
    }

    // ---- Database ----

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrityViolation(DataIntegrityViolationException ex, WebRequest request) {
        log.error("Data integrity violation", ex);
        return build(ErrorCode.DUPLICATE_RESOURCE,
                "The request conflicts with existing data (e.g. a duplicate value for a unique field)",
                request, null);
    }

    // ---- File upload size (thrown by Spring before FileValidationUtils even runs) ----

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex, WebRequest request) {
        return build(ErrorCode.FILE_TOO_LARGE,
                "Uploaded file exceeds the maximum allowed size", request, null);
    }

    // ---- Bean Validation on @RequestParam / @PathVariable ----

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(ConstraintViolationException ex, WebRequest request) {
        List<ErrorResponse.FieldError> fieldErrors = ex.getConstraintViolations().stream()
                .map(violation -> ErrorResponse.FieldError.builder()
                        .field(violation.getPropertyPath().toString())
                        .message(violation.getMessage())
                        .rejectedValue(violation.getInvalidValue())
                        .build())
                .collect(Collectors.toList());
        return build(ErrorCode.VALIDATION_FAILED, "Request parameters failed validation", request, fieldErrors);
    }

    // ---- Fallback: anything unanticipated ----

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex, WebRequest request) {
        log.error("Unhandled exception", ex);
        return build(ErrorCode.INTERNAL_SERVER_ERROR,
                "An unexpected error occurred. Please try again later.", request, null);
    }

    // ---- Overrides for Spring MVC's built-in exceptions (malformed request, not domain errors) ----

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {

        List<ErrorResponse.FieldError> fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .map(this::toFieldError)
                .collect(Collectors.toList());

        ErrorResponse body = ErrorResponse.builder()
                .success(false)
                .errorCode(ErrorCode.VALIDATION_FAILED)
                .message("Request body failed validation")
                .path(extractPath(request))
                .timestamp(LocalDateTime.now())
                .fieldErrors(fieldErrors)
                .build();

        return ResponseEntity.status(ErrorCode.VALIDATION_FAILED.getHttpStatus()).body(body);
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(
            HttpMessageNotReadableException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {

        return ResponseEntity.status(ErrorCode.VALIDATION_FAILED.getHttpStatus()).body(
                ErrorResponse.builder()
                        .success(false)
                        .errorCode(ErrorCode.VALIDATION_FAILED)
                        .message("Malformed request body — please check the JSON syntax and field types")
                        .path(extractPath(request))
                        .timestamp(LocalDateTime.now())
                        .build()
        );
    }

    @Override
    protected ResponseEntity<Object> handleMissingServletRequestParameter(
            MissingServletRequestParameterException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {

        return ResponseEntity.status(ErrorCode.VALIDATION_FAILED.getHttpStatus()).body(
                ErrorResponse.builder()
                        .success(false)
                        .errorCode(ErrorCode.VALIDATION_FAILED)
                        .message("Missing required parameter: '" + ex.getParameterName() + "'")
                        .path(extractPath(request))
                        .timestamp(LocalDateTime.now())
                        .build()
        );
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException ex, WebRequest request) {
        String expectedType = ex.getRequiredType() != null ? ex.getRequiredType().getSimpleName() : "a different type";
        return build(ErrorCode.VALIDATION_FAILED,
                String.format("Parameter '%s' should be of type %s", ex.getName(), expectedType),
                request, null);
    }

    // ---- Shared response builder ----

    private ResponseEntity<ErrorResponse> build(
            ErrorCode errorCode, String message, WebRequest request, List<ErrorResponse.FieldError> fieldErrors) {

        ErrorResponse body = ErrorResponse.builder()
                .success(false)
                .errorCode(errorCode)
                .message(message)
                .path(extractPath(request))
                .timestamp(LocalDateTime.now())
                .fieldErrors(fieldErrors)
                .build();

        return ResponseEntity.status(errorCode.getHttpStatus()).body(body);
    }

    private ErrorResponse.FieldError toFieldError(FieldError fieldError) {
        return ErrorResponse.FieldError.builder()
                .field(fieldError.getField())
                .message(fieldError.getDefaultMessage())
                .rejectedValue(fieldError.getRejectedValue())
                .build();
    }

    private String extractPath(WebRequest request) {
        String description = request.getDescription(false);
        return description.startsWith("uri=") ? description.substring(4) : description;
    }
}
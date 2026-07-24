package com.cadence.exception;

/**
 * Thrown by {@code FileStorageServiceImpl} / {@code FileValidationUtils} when a file upload
 * fails validation (wrong content type, exceeds the per-file-type size limit) or the underlying
 * S3 {@code PutObject} call itself fails. Covers product images, banner images, and seller KYC
 * document uploads uniformly.
 *
 * <p>Mapped by {@link GlobalExceptionHandler} to HTTP 400. A separate, framework-level
 * {@code MaxUploadSizeExceededException} (thrown by Spring before the request body is even fully
 * read, when it exceeds {@code spring.servlet.multipart.max-file-size}) is handled separately
 * and mapped to HTTP 413 — see {@link GlobalExceptionHandler#handleMaxUploadSizeExceeded}.</p>
 */
public class FileUploadException extends RuntimeException {

    public FileUploadException(String message) {
        super(message);
    }

    public FileUploadException(String message, Throwable cause) {
        super(message, cause);
    }
}
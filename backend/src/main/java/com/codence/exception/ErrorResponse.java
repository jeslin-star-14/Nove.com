package com.cadence.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

/**
 * The structured error body returned for every non-2xx response, built exclusively by
 * {@link GlobalExceptionHandler}. Deliberately separate from the success-path
 * {@code ApiResponse<T>} envelope rather than reusing it with {@code data = null} — an error
 * response needs fields ({@link #errorCode}, {@link #path}, {@link #fieldErrors}) that a
 * success response never does, and keeping them apart avoids a DTO with half its fields always
 * null depending on outcome.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {

    private boolean success;
    private ErrorCode errorCode;
    private String message;
    private String path;
    private LocalDateTime timestamp;

    /** Populated only for validation failures — one entry per invalid field. */
    private List<FieldError> fieldErrors;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FieldError {
        private String field;
        private String message;
        private Object rejectedValue;
    }
}
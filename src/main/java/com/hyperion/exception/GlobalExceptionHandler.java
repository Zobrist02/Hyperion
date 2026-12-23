package com.hyperion.exception;

import io.jsonwebtoken.JwtException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(TournamentNotFoundException.class)
    public ResponseEntity<ExceptionResponse> handleTournamentNotFoundException(TournamentNotFoundException ex){

        ExceptionResponse exceptionResponse = new ExceptionResponse("Tournament not found: " + ex.getMessage(), HttpStatus.NOT_FOUND);
        return new ResponseEntity<>(exceptionResponse, exceptionResponse.getStatusCode());
    }

    @ExceptionHandler(TournamentEditException.class)
    public ResponseEntity<ExceptionResponse> handleTournamentEditException(TournamentNotFoundException ex){

        ExceptionResponse exceptionResponse = new ExceptionResponse("Error in modifying Tournament: " + ex.getMessage(), HttpStatus.CONFLICT);
        return new ResponseEntity<>(exceptionResponse, exceptionResponse.getStatusCode());
    }

    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<ExceptionResponse> handleUsernameNotFoundException(UsernameNotFoundException ex){

        ExceptionResponse exceptionResponse = new ExceptionResponse("Username not found: " + ex.getMessage(), HttpStatus.NOT_FOUND);
        return new ResponseEntity<>(exceptionResponse, exceptionResponse.getStatusCode());
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ExceptionResponse> handleAuthenticationException(
            AuthenticationException ex
    ) {
        ExceptionResponse exceptionResponse = new ExceptionResponse(
                "Authentication failed: " + ex.getMessage(),
                HttpStatus.UNAUTHORIZED
        );

        return new ResponseEntity<>(exceptionResponse, exceptionResponse.getStatusCode());
    }

    @ExceptionHandler(JwtException.class)
    public ResponseEntity<ExceptionResponse> handleJwtException(JwtException ex) {
        ExceptionResponse exceptionResponse = new ExceptionResponse(
                "Invalid JWT token: " + ex.getMessage(),
                HttpStatus.UNAUTHORIZED
        );

        return new ResponseEntity<>(exceptionResponse, exceptionResponse.getStatusCode());
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ExceptionResponse> handleAccessDeniedException(
            AccessDeniedException ex
    ) {
        ExceptionResponse exceptionResponse = new ExceptionResponse(
                "Access denied: Insufficient permissions",
                HttpStatus.FORBIDDEN
        );

        return new ResponseEntity<>(exceptionResponse, exceptionResponse.getStatusCode());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ExceptionResponse> handleGenericException(Exception ex) {
        ExceptionResponse exceptionResponse = new ExceptionResponse(
                "An unexpected error occurred: " + ex.getMessage(),
                HttpStatus.INTERNAL_SERVER_ERROR
        );

        return new ResponseEntity<>(
                exceptionResponse,
                exceptionResponse.getStatusCode()
        );
    }
}

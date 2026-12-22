package com.hyperion.exception;

import lombok.Data;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;

@Data
public class ExceptionResponse {

    private LocalDateTime timeStamp;
    private String error;
    private HttpStatus statusCode;

    public ExceptionResponse(String error, HttpStatus statusCode){

        this.timeStamp = LocalDateTime.now();
        this.error = error;
        this.statusCode = statusCode;
    }

}

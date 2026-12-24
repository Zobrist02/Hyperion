package com.hyperion.dto;

import com.hyperion.enums.PlayerResult;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MatchResultRequestDto {

    @NotNull
    private PlayerResult result;
}
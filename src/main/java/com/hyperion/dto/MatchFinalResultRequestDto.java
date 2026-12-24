package com.hyperion.dto;

import com.hyperion.enums.FinalMatchResult;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MatchFinalResultRequestDto {

    @NotNull
    private FinalMatchResult finalResult;

}
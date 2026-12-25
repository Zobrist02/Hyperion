package com.hyperion.dto;

import com.hyperion.enums.Roles;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginResponseDto {

    String jwt;
    Long userId;
    String username;
    String name;
    Roles role;
}

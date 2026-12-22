package com.hyperion.dto;

import com.hyperion.enums.Roles;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class SignupRequestDto {

    private String name;

    private String username;

    private String email;

    private String phone;

    private String password;

    private Roles role;
}
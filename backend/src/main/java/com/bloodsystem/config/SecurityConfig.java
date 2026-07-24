package com.bloodsystem.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;


@Configuration
@EnableMethodSecurity
public class SecurityConfig {


    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;



    @Bean
    public PasswordEncoder passwordEncoder(){

        return new BCryptPasswordEncoder();

    }




    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration authConfig
    ) throws Exception {

        return authConfig.getAuthenticationManager();

    }






    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {


        http

                .csrf(csrf -> csrf.disable())


                .cors(cors -> {})



                .authorizeHttpRequests(auth -> auth



                        // LOGIN
                        .requestMatchers(
                                "/api/auth/**"
                        )
                        .permitAll()





                        // USER MANAGEMENT
                        .requestMatchers(
                                "/api/users/**"
                        )
                        .hasRole(
                                "Administrator"
                        )





                        // ROLES
                        .requestMatchers(
                                "/api/roles/**"
                        )
                        .hasRole(
                                "Administrator"
                        )






                        // DONORS
                        .requestMatchers(
                                "/api/donors/**"
                        )
                        .hasAnyRole(
                                "Administrator",
                                "Staff",
                                "Lab Technician"
                        )







                        // DONATIONS
                        .requestMatchers(
                                "/api/donations/**"
                        )
                        .hasAnyRole(
                                "Administrator",
                                "Lab Technician"
                        )







                        // BLOOD REQUESTS
                        .requestMatchers(
                                "/api/requests/**"
                        )
                        .hasAnyRole(
                                "Administrator",
                                "Doctor",
                                "Staff"
                        )








                        // INVENTORY
                        .requestMatchers(
                                "/api/inventory/**"
                        )
                        .hasAnyRole(
                                "Administrator",
                                "Doctor",
                                "Lab Technician"
                        )








                        // REPORTS
                        .requestMatchers(
                                "/api/reports/**"
                        )
                        .hasRole(
                                "Administrator"
                        )






                        // OTHER APIs
                        .anyRequest()
                        .authenticated()


                )



                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );



        return http.build();

    }

}
package com.bloodsystem.service;


import com.bloodsystem.model.User;
import com.bloodsystem.repository.UserRepository;


import org.springframework.beans.factory.annotation.Autowired;

import org.springframework.security.core.authority.SimpleGrantedAuthority;

import org.springframework.security.core.userdetails.*;

import org.springframework.stereotype.Service;


import java.util.List;



@Service
public class UserDetailsServiceImpl
        implements UserDetailsService {



    @Autowired
    private UserRepository userRepository;





    @Override
    public UserDetails loadUserByUsername(
            String username
    )
            throws UsernameNotFoundException {



        User user =
                userRepository.findByUsername(username)

                        .orElseThrow(
                                ()-> new UsernameNotFoundException(
                                        "User not found"
                                )
                        );





        String role =
                user.getRole().getName();





// DATABASE ROLE TO SECURITY ROLE

        if(role.equals("System Administrator")){

            role="ADMIN";

        }

        else if(role.equals("Blood Bank Staff")){

            role="STAFF";

        }

        else if(role.equals("Medical Officer")){

            role="DOCTOR";

        }

        else if(role.equals("Laboratory Staff")){

            role="TECHNICIAN";

        }





        return org.springframework.security.core.userdetails.User


                .withUsername(
                        user.getUsername()
                )


                .password(
                        user.getPassword()
                )



                .authorities(
                        List.of(
                                new SimpleGrantedAuthority(
                                        "ROLE_"+role
                                )
                        )
                )



                .disabled(
                        user.getStatus()!=null
                                &&
                                !user.getStatus()
                )



                .build();


    }



}
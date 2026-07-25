package com.bloodsystem.model;


import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;


import java.time.LocalDate;
import java.time.LocalDateTime;



@Entity
@Table(name="donors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Donor {


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="donor_id")
    private Integer id;



    @Column(
            name="donor_code",
            unique=true,
            nullable=false
    )
    private String donorCode;



    @Column(
            name="full_name",
            nullable=false
    )
    private String fullName;



    private String gender;



    private Integer age;




    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(
            name="blood_group_id",
            nullable=false
    )
    @JsonIgnoreProperties({
            "donors"
    })
    private BloodGroup bloodGroup;



    private String phone;


    private String email;



    @Column(columnDefinition="TEXT")
    private String address;



    @Column(columnDefinition="TEXT")
    private String photo;



    private LocalDate lastDonationDate;



    @Builder.Default
    private Integer totalDonations = 0;



    @Builder.Default
    private String status = "Active";



    @CreationTimestamp
    private LocalDateTime createdAt;



    @UpdateTimestamp
    private LocalDateTime updatedAt;


}
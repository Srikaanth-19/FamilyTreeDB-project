package com.familytree.family_tree_api.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "members")
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String gender;

    @Column(name = "father_id")
    private Long fatherId;

    @Column(name = "mother_id")
    private Long motherId;

    @Column(name = "spouse_id")
    private Long spouseId;

    public Member() {}

    // Getters and Setters

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getGender() { return gender; }
    public Long getFatherId() { return fatherId; }
    public Long getMotherId() { return motherId; }
    public Long getSpouseId() { return spouseId; }

    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setGender(String gender) { this.gender = gender; }
    public void setFatherId(Long fatherId) { this.fatherId = fatherId; }
    public void setMotherId(Long motherId) { this.motherId = motherId; }
    public void setSpouseId(Long spouseId) { this.spouseId = spouseId; }
}
package com.familytree.family_tree_api.controller;

import com.familytree.family_tree_api.entity.Member;
import com.familytree.family_tree_api.service.MemberService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/members")
@CrossOrigin
public class MemberController {

    private final MemberService service;

    public MemberController(MemberService service) {
        this.service = service;
    }

    @PostMapping
    public Member addMember(@RequestBody Member member) {
        return service.addMember(member);
    }

    @GetMapping
    public List<Member> getAllMembers() {
        return service.getAllMembers();
    }

    @DeleteMapping("/{id}")
    public String deleteMember(@PathVariable Long id) {
        service.deleteMember(id);
        return "Deleted successfully";
    }

    @GetMapping("/{id}/children")
    public List<Member> getChildren(@PathVariable Long id) {
        return service.getChildren(id);
    }

    @GetMapping("/{id}/siblings")
    public List<Member> getSiblings(@PathVariable Long id) {
        return service.getSiblings(id);
    }

    @GetMapping("/{id}/spouse")
    public Member getSpouse(@PathVariable Long id) {
        return service.getSpouse(id);
    }

    @PostMapping("/{id}/marry/{spouseId}")
    public void marry(@PathVariable Long id,
        @PathVariable Long spouseId) {
        service.marry(id, spouseId);
}
}
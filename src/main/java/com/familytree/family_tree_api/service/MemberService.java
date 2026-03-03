package com.familytree.family_tree_api.service;

import com.familytree.family_tree_api.entity.Member;
import com.familytree.family_tree_api.repository.MemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MemberService {

    private final MemberRepository repository;

    public Member saveMember(Member member) {

    // Save first
    Member savedMember = repository.save(member);

    // If spouseId is provided
    if (savedMember.getSpouseId() != null) {

        Member spouse = repository
                .findById(savedMember.getSpouseId())
                .orElseThrow(() -> new RuntimeException("Spouse not found"));

        // Prevent self marriage
        if (spouse.getId().equals(savedMember.getId())) {
            throw new RuntimeException("Member cannot marry themselves");
        }

        // Set reverse relationship
        spouse.setSpouseId(savedMember.getId());
        repository.save(spouse);
    }

    return savedMember;
}

    public MemberService(MemberRepository repository) {
        this.repository = repository;
    }

    public Member addMember(Member member) {
        return repository.save(member);
    }

    public List<Member> getAllMembers() {
        return repository.findAll();
    }

    public void deleteMember(Long id) {
        repository.deleteById(id);
    }

    public List<Member> getChildren(Long parentId) {
        return repository.findByFatherId(parentId);
    }

    public List<Member> getSiblings(Long memberId) {
        Member member = repository.findById(memberId).orElseThrow();
        return repository.findByFatherId(member.getFatherId())
                .stream()
                .filter(m -> !m.getId().equals(memberId))
                .toList();
    }

    public Member linkSpouse(Long id, Long spouseId) {
        Member m1 = repository.findById(id).orElseThrow();
        Member m2 = repository.findById(spouseId).orElseThrow();

        m1.setSpouseId(spouseId);
        m2.setSpouseId(id);

        repository.save(m1);
        repository.save(m2);

        return m1;
    }

    public Member getSpouse(Long id) {
        Member member = repository.findById(id).orElseThrow();
        if (member.getSpouseId() == null) return null;
        return repository.findById(member.getSpouseId()).orElse(null);
    }

    @Transactional
    public void marry(Long id, Long spouseId) {

    if (id.equals(spouseId)) {
        throw new RuntimeException("Cannot marry same person");
    }

    Member m1 = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Member not found"));

    Member m2 = repository.findById(spouseId)
            .orElseThrow(() -> new RuntimeException("Spouse not found"));

    if (m1.getSpouseId() != null || m2.getSpouseId() != null) {
        throw new RuntimeException("One member already married");
    }

    // Save both inside one transaction
    m1.setSpouseId(spouseId);
    m2.setSpouseId(id);

    repository.save(m1);
    repository.save(m2);
}


}
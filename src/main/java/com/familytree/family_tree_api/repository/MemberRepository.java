package com.familytree.family_tree_api.repository;

import com.familytree.family_tree_api.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MemberRepository extends JpaRepository<Member, Long> {

    List<Member> findByFatherId(Long fatherId);
    List<Member> findByMotherId(Long motherId);
}
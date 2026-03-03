CREATE DATABASE family_tree_db;
USE family_tree_db;
CREATE TABLE members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    
    name VARCHAR(100) NOT NULL,
    
    gender ENUM('MALE','FEMALE') NOT NULL,
    
    parent_id BIGINT NULL,
    
    spouse_id BIGINT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_parent
        FOREIGN KEY (parent_id)
        REFERENCES members(id)
        ON DELETE SET NULL,
        
    CONSTRAINT fk_spouse
        FOREIGN KEY (spouse_id)
        REFERENCES members(id)
        ON DELETE SET NULL
);

CREATE INDEX idx_parent ON members(parent_id);
CREATE INDEX idx_spouse ON members(spouse_id);

DROP TABLE members;

CREATE TABLE members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    
    name VARCHAR(100) NOT NULL,
    
    gender ENUM('MALE','FEMALE') NOT NULL,
    
    father_id BIGINT NULL,
    mother_id BIGINT NULL,
    spouse_id BIGINT NULL,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_father
        FOREIGN KEY (father_id)
        REFERENCES members(id)
        ON DELETE SET NULL,
        
    CONSTRAINT fk_mother
        FOREIGN KEY (mother_id)
        REFERENCES members(id)
        ON DELETE SET NULL,
        
    CONSTRAINT fk_spouse
        FOREIGN KEY (spouse_id)
        REFERENCES members(id)
        ON DELETE SET NULL
);

CREATE INDEX idx_father ON members(father_id);
CREATE INDEX idx_mother ON members(mother_id);
CREATE INDEX idx_spouse ON members(spouse_id);
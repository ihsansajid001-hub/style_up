-- Room for more than one colour or size, stored as a comma separated list
ALTER TABLE products MODIFY COLUMN color VARCHAR(255) NULL;
ALTER TABLE products MODIFY COLUMN size VARCHAR(255) NULL;

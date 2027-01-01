CREATE TABLE IF NOT EXISTS users (
 userid VARCHAR(80) PRIMARY KEY, provider_id VARCHAR(80), technician_id VARCHAR(80),profile_url TEXT, username VARCHAR(120) UNIQUE, name VARCHAR(160), mobile VARCHAR(30),
 email VARCHAR(255) UNIQUE, password VARCHAR(255) NOT NULL, usertype VARCHAR(30), isactive INT DEFAULT 1, created_on DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS clinic_accounts (
 userid VARCHAR(80) PRIMARY KEY, role VARCHAR(30), version INT DEFAULT 0,
 reset_hash CHAR(64), expires DATETIME
);
CREATE TABLE IF NOT EXISTS doctor (
 dr_id VARCHAR(80) PRIMARY KEY, dr_name VARCHAR(160), email VARCHAR(255),mobile VARCHAR(30),gender VARCHAR(30),
 category VARCHAR(120),description TEXT,image TEXT,full_address TEXT,isactive INT DEFAULT 1
);
CREATE TABLE IF NOT EXISTS cities (city_id VARCHAR(80) PRIMARY KEY,cityname VARCHAR(160),statename VARCHAR(160),country VARCHAR(80),pincode VARCHAR(20),isactive INT DEFAULT 1);
CREATE TABLE IF NOT EXISTS patients (
 patient_id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(160) NOT NULL, mobile VARCHAR(30) NOT NULL, email VARCHAR(255),
 dob DATE, gender VARCHAR(30), address TEXT, city_id VARCHAR(80), isActive INT DEFAULT 1, INDEX(mobile,name)
);
CREATE TABLE IF NOT EXISTS appointments (
 appointment_id BIGINT AUTO_INCREMENT PRIMARY KEY, doctor_id VARCHAR(80), dr_name VARCHAR(160), patient_id BIGINT NOT NULL,
 appointment_date DATE, appointment_time VARCHAR(80), appointmentCreatedBy VARCHAR(50), status VARCHAR(50), next_visit DATE,
 prescription TEXT, tests TEXT, reason TEXT, uploaded_prescription VARCHAR(255),
 fees DECIMAL(12,2) DEFAULT 0, payment_cash DECIMAL(12,2) DEFAULT 0, payment_online DECIMAL(12,2) DEFAULT 0,
 discount DECIMAL(12,2) DEFAULT 0, discount_given_by VARCHAR(120), payment_status VARCHAR(40) DEFAULT 'Pending',
 isActive INT DEFAULT 1, INDEX(doctor_id,appointment_date), INDEX(patient_id), INDEX(next_visit)
);
CREATE TABLE IF NOT EXISTS appointment_chief_complaints (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,appointment_id BIGINT,complaint TEXT,duration VARCHAR(120),severity VARCHAR(120),created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,INDEX(appointment_id)
);
CREATE TABLE IF NOT EXISTS appointment_tests (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,appointment_id BIGINT,test_name VARCHAR(255),instructions TEXT,INDEX(appointment_id)
);
CREATE TABLE IF NOT EXISTS appointment_medications (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,appointment_id BIGINT,medicine_name VARCHAR(255),dosage VARCHAR(120),frequency VARCHAR(120),duration VARCHAR(120),instructions TEXT,INDEX(appointment_id)
);
CREATE TABLE IF NOT EXISTS clinic_notes (
 appointment_id BIGINT PRIMARY KEY, vitals TEXT, allergies TEXT, history TEXT, diagnosis TEXT, advice TEXT, signed_by VARCHAR(80), signed_at DATETIME
);
CREATE TABLE IF NOT EXISTS clinic_documents (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,appointment_id BIGINT,kind VARCHAR(20),filename VARCHAR(255),created_at DATETIME DEFAULT CURRENT_TIMESTAMP,INDEX(appointment_id)
);
CREATE TABLE IF NOT EXISTS clinic_audit (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,actor VARCHAR(80),event VARCHAR(120),record_id VARCHAR(120),created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS clinic_catalog (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,kind VARCHAR(20),name VARCHAR(200),category VARCHAR(100),unit VARCHAR(60),
 price DECIMAL(12,2),cost DECIMAL(12,2),details VARCHAR(255),active INT DEFAULT 1, UNIQUE(kind,name,unit)
);
CREATE TABLE IF NOT EXISTS clinic_prices (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,item_id BIGINT,price DECIMAL(12,2),actor VARCHAR(80),created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS clinic_charges (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,appointment_id BIGINT,item_id BIGINT,kind VARCHAR(20),name VARCHAR(255),unit VARCHAR(60),
 price DECIMAL(12,2),quantity INT,source_id BIGINT,batch_id BIGINT, UNIQUE(appointment_id,kind,source_id),INDEX(appointment_id)
);
CREATE TABLE IF NOT EXISTS clinic_invoices (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,appointment_id BIGINT UNIQUE,discount DECIMAL(12,2),total DECIMAL(12,2),
 snapshot JSON,actor VARCHAR(80),issued_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS clinic_payments (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,appointment_id BIGINT,amount DECIMAL(12,2),method VARCHAR(20),reference VARCHAR(140),
 actor VARCHAR(80),request_id VARCHAR(80) UNIQUE,paid_at DATETIME DEFAULT CURRENT_TIMESTAMP, INDEX(appointment_id),INDEX(paid_at)
);
CREATE TABLE IF NOT EXISTS clinic_lab (
 test_id BIGINT PRIMARY KEY,appointment_id BIGINT,stage VARCHAR(40),result TEXT,updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS clinic_batches (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,item_id BIGINT,batch VARCHAR(80),supplier VARCHAR(140),expiry DATE,stock INT,received INT, UNIQUE(item_id,batch)
);
CREATE TABLE IF NOT EXISTS clinic_expenses (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,category VARCHAR(80),description VARCHAR(255),amount DECIMAL(12,2),spent_on DATE,actor VARCHAR(80)
);
CREATE TABLE IF NOT EXISTS clinic_schedule (
 doctor_id VARCHAR(80),day DATE,opens VARCHAR(5),closes VARCHAR(5),closed INT,PRIMARY KEY(doctor_id,day)
);
CREATE TABLE IF NOT EXISTS clinic_queue (
 appointment_id BIGINT PRIMARY KEY,day DATE,token INT,stage VARCHAR(40),arrival DATETIME DEFAULT CURRENT_TIMESTAMP,UNIQUE(day,token)
);
CREATE TABLE IF NOT EXISTS feedbacks (fId BIGINT AUTO_INCREMENT PRIMARY KEY,message TEXT,rating INT,isActive INT DEFAULT 1,created_on DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS settings (setting_id BIGINT AUTO_INCREMENT PRIMARY KEY,setting_name VARCHAR(255),setting_value TEXT,isactive INT DEFAULT 1);
CREATE TABLE IF NOT EXISTS category (category_id INT AUTO_INCREMENT PRIMARY KEY,category_name VARCHAR(255),isactive INT DEFAULT 1,created_on DATETIME DEFAULT CURRENT_TIMESTAMP,updated_on DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS team (id BIGINT PRIMARY KEY,name VARCHAR(160),designation TEXT,department TEXT,image TEXT,description TEXT,sequence INT,linkedin TEXT,portfolio TEXT,twitter TEXT,isactive INT DEFAULT 1);
CREATE TABLE IF NOT EXISTS testimonials (testimonial_Id BIGINT AUTO_INCREMENT PRIMARY KEY,author_name VARCHAR(160),author_image TEXT,author_designation TEXT,testimonial_text TEXT,rating INT,is_active INT DEFAULT 1,created_on DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS faqs (faq_id BIGINT AUTO_INCREMENT PRIMARY KEY,question TEXT,answer TEXT,type VARCHAR(120),isactive INT DEFAULT 1);
CREATE TABLE IF NOT EXISTS blogs (blogid BIGINT AUTO_INCREMENT PRIMARY KEY,title TEXT,blogtext LONGTEXT,author TEXT,tags TEXT,category_name TEXT,doctor_id VARCHAR(80),blog_img TEXT,created_on DATETIME DEFAULT CURRENT_TIMESTAMP,isactive INT DEFAULT 1);
CREATE TABLE IF NOT EXISTS contact (contactid BIGINT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(160),email VARCHAR(255),mobile VARCHAR(30),subject TEXT,message TEXT,userid VARCHAR(80),isactive INT DEFAULT 1,created_on DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS complains (complainid BIGINT AUTO_INCREMENT PRIMARY KEY,name VARCHAR(160),email VARCHAR(255),mobile VARCHAR(30),subject TEXT,message TEXT,complaintType VARCHAR(120),status VARCHAR(40),isactive INT DEFAULT 1,created_on DATETIME DEFAULT CURRENT_TIMESTAMP);

CREATE TABLE IF NOT EXISTS clinic_mfa (userid VARCHAR(80) PRIMARY KEY, secret TEXT NOT NULL, enabled BOOLEAN DEFAULT 0, last_step BIGINT DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS clinic_profile (id INT PRIMARY KEY, config JSON NOT NULL);
CREATE TABLE IF NOT EXISTS clinic_stock_log (id BIGINT AUTO_INCREMENT PRIMARY KEY, batch_id BIGINT NOT NULL, movement VARCHAR(20) NOT NULL, qty INT NOT NULL, unit_cost DECIMAL(12,2), reference VARCHAR(100), actor VARCHAR(80), created_at DATETIME DEFAULT CURRENT_TIMESTAMP, INDEX(batch_id));

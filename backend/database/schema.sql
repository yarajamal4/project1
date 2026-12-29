CREATE DATABASE IF NOT EXISTS quizzy CHARACTER SET utf8mb4;
USE quizzy;
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY, first_name VARCHAR(60) NOT NULL, last_name VARCHAR(60) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE, password_hash VARCHAR(100) NOT NULL, role ENUM('student','admin') NOT NULL DEFAULT 'student'
);
CREATE TABLE subjects (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, category VARCHAR(60), description TEXT, icon VARCHAR(16), color VARCHAR(20), topics JSON
);
CREATE TABLE quizzes (
  id INT AUTO_INCREMENT PRIMARY KEY, subject_id INT NOT NULL, title VARCHAR(150) NOT NULL, duration INT, difficulty VARCHAR(20), icon VARCHAR(16), color VARCHAR(20), FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);
CREATE TABLE quiz_questions (
  id INT AUTO_INCREMENT PRIMARY KEY, quiz_id INT NOT NULL, question TEXT NOT NULL, options JSON NOT NULL, correct_index INT NOT NULL, FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);
CREATE TABLE quiz_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, quiz_id INT NOT NULL, score INT NOT NULL, total_questions INT NOT NULL, percentage INT NOT NULL, attempt_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE RESTRICT
);
CREATE TABLE quiz_attempt_answers (
  id INT AUTO_INCREMENT PRIMARY KEY, attempt_id INT NOT NULL, question_id INT NULL, question_text TEXT NOT NULL, selected_answer TEXT NULL, correct_answer TEXT NOT NULL, is_correct BOOLEAN NOT NULL, is_unanswered BOOLEAN NOT NULL, FOREIGN KEY (attempt_id) REFERENCES quiz_attempts(id) ON DELETE CASCADE, FOREIGN KEY (question_id) REFERENCES quiz_questions(id) ON DELETE SET NULL
);
CREATE TABLE flashcards (
  id INT AUTO_INCREMENT PRIMARY KEY, subject_id INT NOT NULL, question TEXT NOT NULL, answer TEXT NOT NULL, FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
);

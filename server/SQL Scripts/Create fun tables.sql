create table users(
	user_id varchar(255) primary key,
	password varchar(255),
	name varchar(255)
);

create table blogs (
	blog_id Serial Primary Key,
	creator_name varchar(255),
	creator_user_id varchar(255),
	title varchar(255),
	body TEXT,
	date_created timestamp,
	foreign key (creator_user_id) references users(user_id)
);
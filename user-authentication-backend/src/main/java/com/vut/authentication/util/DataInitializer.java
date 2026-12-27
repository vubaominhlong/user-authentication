package com.vut.authentication.util;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.BatchPreparedStatementSetter;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Value("${app.seed.total-users: 1000}")
    private int totalUsers;

    @Value("${app.seed.total-posts: 100}")
    private int totalPosts;

    @Value("${app.seed.batch-size: 10}")
    private int batchSize;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        long existingUsers = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users", Long.class);
        if (existingUsers >= totalUsers) {
            System.out.println("Bulk seed already applied (existing users=" + existingUsers + ", target users =" + totalUsers + "). Skipping.");
            System.out.println("To apply a smaller seed target, reset database data/volumes first.");
            return;
        }
        String sharedHash = passwordEncoder.encode("Password123");
        long now = System.currentTimeMillis();

        upsertNamedUser("admin", "admin@example.com", "Administrator", sharedHash, now);

        System.out.println("Inserting " + totalUsers + " users in batches of " + batchSize + " ...");
        long userStart = System.currentTimeMillis();

        String userSql = "INSERT IGNORE INTO users (username, password, email, full_name, is_active, created_at, updated_at) " +
            "VALUES (?, ?, ?, ?, 1, ?, ?)";

        for (int base = 1; base <= totalUsers; base += batchSize) {
            final int from = base;
            final int to = Math.min(base + batchSize - 1, totalUsers);

            jdbcTemplate.batchUpdate(userSql, new BatchPreparedStatementSetter() {

                @Override
                public void setValues(PreparedStatement ps, int i) throws SQLException {
                    int num = from + i;
                    ps.setString(1, "user" + num);
                    ps.setString(2, sharedHash);
                    ps.setString(3, "user" + num + "@example");
                    ps.setString(4, "user " + num);
                    ps.setLong(5, now);
                    ps.setLong(6, now);
                }

                @Override
                public int getBatchSize() {
                    return to -from + 1;
                }
            });

            if (from % 100000 == 1) {
                System.out.printf(" ... inserted up to user%d%n", to);
            }
        }

        long userElapsed = System.currentTimeMillis() - userStart;
        System.out.printf("%d users inserted in %.1f s%n", totalUsers, userElapsed/1000.0);

        List<Long> userIds = jdbcTemplate.queryForList(
            "SELECT id FROM users ORDER BY id LIMIT " + totalUsers, Long.class
        );

        System.out.println("Inserting " + totalPosts + " posts ...");
        long postStart = System.currentTimeMillis();

        String postSql = "INSERT INTO posts (title, content, user_id, created_at, updated_at) VAlUES (?, ?, ?, ?, ?)";

        for (int base = 0; base < totalPosts; base += batchSize) {
            final int from = base;
            final int to = Math.min(base + batchSize, totalPosts);

            jdbcTemplate.batchUpdate(postSql, new BatchPreparedStatementSetter() {
                @Override
                public void setValues(PreparedStatement ps, int i) throws SQLException {
                    int postNum = from + i + 1;
                    Long authorId = userIds.get((from + 1) % userIds.size());
                    ps.setString(1, "Post Title #" + postNum);
                    ps.setString(2, "This is the content of post number " + postNum + ". Auto-generated for bulk seed.");
                    ps.setLong(3, authorId);
                    ps.setLong(4, now);
                    ps.setLong(5, now);
                }

                @Override
                public int getBatchSize() {
                    return to - from;
                }
            });
        }

        Long postElapsed = System.currentTimeMillis() - postStart;
        System.out.printf("%d posts inserted in %.1f s%n", totalPosts, postElapsed/1000.0);

        System.out.println("___________________________________");
        System.out.println("Seed complete. Test credentials:");
        System.out.println(" admin  /  Password123");
        System.out.println(" user1  /  Password123 (up to user" + totalUsers + ")");
        System.out.println("___________________________________");

    }

    private void upsertNamedUser(String username, String email, String fullName, String hash, long now) {
        jdbcTemplate.update(
            "INSERT INTO  users(username, password, email, full_name, is_active, created_at, updated_at) " +
                "VALUES (?, ?, ?, ?, 1, ?, ?) " +
                "ON DUPLICATE KEY UPDATE password = VALUES(password), is_active=1, updated_at=VALUES(updated_at)",
                username, hash, email, fullName, now, now
        );
    }
}


package ua.schoolplayers.user;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/users")
@CrossOrigin
public class UserController {

    private final UserRepository repository;

    public UserController(UserRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<User> getUsers() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public User getUser(@PathVariable Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Player not found"));
    }

    @GetMapping("/ranking")
    public List<User> getRanking() {
        return repository.findAllByOrderByPointsDesc();
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        return repository.save(user);
    }

    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id,
                           @RequestBody User updated) {

        User user = getUser(id);

        user.setDisplayName(updated.getDisplayName());
        user.setClassName(updated.getClassName());
        user.setDescription(updated.getDescription());
        user.setAvatarUrl(updated.getAvatarUrl());

        return repository.save(user);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        repository.deleteById(id);
    }
}

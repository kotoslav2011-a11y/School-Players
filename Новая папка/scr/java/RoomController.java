
package ua.schoolplayers.room;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin
public class RoomController {

    private final RoomRepository repository;

    public RoomController(RoomRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Room> getRooms() {
        return repository.findAll();
    }

    @PostMapping
    public Room createRoom(@RequestBody Room room) {
        return repository.save(room);
    }

    @DeleteMapping("/{id}")
    public void deleteRoom(@PathVariable Long id) {
        repository.deleteById(id);
    }
}

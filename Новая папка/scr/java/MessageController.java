
package ua.schoolplayers.message;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin
public class MessageController {

    private final MessageRepository repository;

    public MessageController(MessageRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/room/{roomId}")
    public List<Message> getRoomMessages(@PathVariable Long roomId) {
        return repository.findByRoomIdOrderBySentAtAsc(roomId);
    }

    @PostMapping
    public Message sendMessage(@RequestBody Message message) {
        return repository.save(message);
    }

    @GetMapping("/private/{user1}/{user2}")
    public List<Message> getPrivateMessages(
            @PathVariable Long user1,
            @PathVariable Long user2) {

        return repository
            .findBySenderIdAndReceiverIdOrReceiverIdAndSenderIdOrderBySentAtAsc(
                user1, user2, user1, user2
            );
    }
}

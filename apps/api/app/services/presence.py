import json

from fastapi import WebSocket


class PresenceHub:
    def __init__(self) -> None:
        self.connections: dict[str, WebSocket] = {}
        self.states: dict[str, dict] = {}

    async def connect(self, client_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.connections[client_id] = websocket

    def disconnect(self, client_id: str) -> None:
        self.connections.pop(client_id, None)
        self.states.pop(client_id, None)

    async def update(self, client_id: str, payload: dict) -> None:
        self.states[client_id] = payload
        await self.broadcast()

    async def broadcast(self) -> None:
        message = json.dumps({"kind": "presence", "ghosts": list(self.states.values())})
        stale: list[str] = []
        for client_id, websocket in self.connections.items():
            try:
                await websocket.send_text(message)
            except Exception:
                stale.append(client_id)
        for client_id in stale:
            self.disconnect(client_id)


presence_hub = PresenceHub()

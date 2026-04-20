"""Player Graph Init Agent — tạo đồ thị quan hệ cá nhân hóa cho người chơi.

Agent này chạy SAU KHI World Extraction hoàn chỉnh, cụ thể khi:
    1. Người chơi khởi tạo thân phận (tên, background)
    2. Người chơi chọn một World để du nhập (world_id)
    3. Người chơi chọn điểm thời gian nhập vào (timepoint/arc)

Nhiệm vụ:
    - Đọc entities từ Firestore World Store (world_id)
    - Tạo relationships giữa các entities trong bối cảnh của player
    - Xây dựng Player Graph (đồ thị cá nhân hóa) phản ánh:
        * Góc nhìn của nhân vật player trong thế giới đó
        * Hiệu ứng cánh bướm (butterfly effect) khi player thay đổi timeline
    - Lưu Player Graph vào Firestore: /players/{player_id}/graph/

TODO (Phase 2):
    [ ] Implement PlayerGraphState schema
    [ ] Implement nodes:
        - identity_setup_node    (nhận player identity)
        - world_reader_node      (đọc entities từ world_id)
        - relationship_builder_node  (gen relationships theo góc nhìn player)
        - event_injector_node    (tạo events causal graph có player tham gia)
        - player_graph_upload_node  (write Player Graph lên Firestore)
    [ ] Implement graph: identity → read_world → build_relationships → inject_events → upload
    [ ] Implement FastAPI endpoint: POST /player-graph/init
"""

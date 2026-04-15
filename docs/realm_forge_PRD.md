# RealmForge v1.0 — Product Requirements Document

> **AI-Native Reincarnation Fiction Engine** — Nền tảng phiêu lưu tiểu thuyết tương tác, nơi AI tái cấu trúc các tiểu thuyết nổi tiếng thành thế giới sống, sau đó đưa người chơi nhập thế vào một thân phận cụ thể tại một mốc truyện cụ thể để họ tự viết lại số phận của mình.

**Version:** 1.0  
**Status:** Draft  
**Language:** Vietnamese-first MVP

---

## 1. Executive Summary

RealmForge là một sản phẩm nằm giữa **game chữ**, **story engine**, và **nền tảng xuất bản tiểu thuyết AI-native**. Người chơi không chỉ trò chuyện với AI, mà bước vào một thế giới tiểu thuyết có logic nội tại, timeline rõ ràng, nhân vật có ký ức, quan hệ có tiến triển, và mọi lựa chọn đều để lại dấu vết lâu dài lên câu chuyện.

Điểm cốt lõi của RealmForge v4.0 là:

1. **AI World Reconstruction** — hệ thống dùng deep agent để tái cấu trúc một tiểu thuyết nổi tiếng thành một “world model” có thể chơi được, bao gồm NPC, quan hệ, phe phái, công pháp, vật phẩm, mốc truyện, và trạng thái thế giới theo thời gian.
2. **Identity Insertion** — người chơi không vào world một cách mơ hồ, mà được gán hoặc tự chọn một **thân phận nhập thế** tại một **mốc sự kiện cụ thể**.
3. **Timepoint-Based Story Entry** — cùng một thế giới nhưng vào ở các mốc khác nhau sẽ tạo ra các trạng thái khởi đầu, quan hệ, quyền lực và xung đột khác nhau.
4. **Interactive Novel Output** — mỗi phiên chơi vừa là game để chơi, vừa là tiểu thuyết để đọc, và có thể được xuất thành Chronicle đọc lại được.

RealmForge không cố ép người chơi đi lại nguyên tác. Dữ liệu gốc của tiểu thuyết được dùng làm nền tham chiếu để khởi tạo thế giới và dự đoán diễn tiến hợp lý, nhưng từ thời điểm người chơi nhập thế, hệ thống phải cho phép số phận rẽ nhánh.

---

## 2. Product Vision

### 2.1 Tầm nhìn dài hạn

Trở thành nền tảng hàng đầu cho **interactive reincarnation fiction**, nơi người dùng có thể bước vào các thế giới văn học, chọn hoặc nhận một kiếp sống cụ thể, rồi trải qua một hành trình vừa có agency cao vừa giữ được logic thế giới và chất lượng văn chương.

### 2.2 Lời hứa sản phẩm

> “Bước vào một thế giới tiểu thuyết nổi tiếng, nhận lấy một thân phận tại đúng khoảnh khắc định mệnh, và sống thành một câu chuyện mới đủ hay để đọc lại như một cuốn tiểu thuyết của riêng mình.”

### 2.3 Core fantasy

RealmForge phục vụ ba fantasy cốt lõi:

1. **Nhập Thế** — “Ta muốn bước vào thế giới tiểu thuyết mình yêu thích.”
2. **Đổi Số Phận** — “Ta muốn vào đúng khoảnh khắc quan trọng và làm khác đi.”
3. **Sống Thành Truyện** — “Ta muốn hành trình đó được kể lại như một cuốn tiểu thuyết do chính ta tạo ra.”

---

## 3. User Problem & Opportunity

### 3.1 Vấn đề người dùng hiện tại

Người yêu tiểu thuyết, nhập vai và fanfiction hiện gặp 5 vấn đề lớn:

1. **Chat roleplay thiếu cấu trúc dài hạn**  
   Trải nghiệm AI chat thường vui trong ngắn hạn nhưng nhanh quên ngữ cảnh, lỏng continuity, hoặc mất logic nhân vật.

2. **Game cốt truyện thiếu agency thật**  
   Người chơi thường chỉ chọn giữa vài nhánh có sẵn, không thể chen vào một mốc định mệnh cụ thể rồi tạo ra butterfly effect sâu.

3. **Fanfiction khó bắt đầu và khó hoàn thành**  
   Nhiều người muốn viết “nếu ta là Dương Khang thì sao”, “nếu ta cứu nhân vật đó sớm hơn thì sao”, nhưng thiếu thời gian, kỹ năng hoặc cấu trúc để biến nó thành một tác phẩm hoàn chỉnh.

4. **Chưa có sản phẩm nào kết hợp tốt giữa lore, timeline, identity insertion và thành phẩm**  
   Có sản phẩm mạnh về lore, có sản phẩm mạnh về chat, có sản phẩm mạnh về writing assist, nhưng chưa có sản phẩm giúp người chơi vừa nhận một thân phận sống thật trong truyện vừa thu được một “cuốn truyện” hoàn chỉnh.

5. **Thiếu trải nghiệm “nhập vào đúng khoảnh khắc”**  
   Người dùng thường không chỉ muốn vào một thế giới, mà muốn vào đúng khoảnh khắc “nếu mình ở đó thì sao”. Đây là nhu cầu cực mạnh nhưng ít sản phẩm giải quyết tốt.

### 3.2 Jobs To Be Done

Người dùng đến với RealmForge để:
- “Cho tôi cảm giác mình thật sự sống trong một thế giới tiểu thuyết.”
- “Cho tôi một thân phận đủ thú vị để chơi.”
- “Cho tôi quyền vào đúng một mốc định mệnh và can thiệp vào nó.”
- “Cho tôi một câu chuyện đủ cuốn để tôi muốn quay lại.”
- “Cho tôi một thành phẩm đủ hay để đọc lại hoặc chia sẻ cho người khác.”

---

## 4. Target Users

| Persona | Mô tả | Nhu cầu chính |
|---|---|---|
| **Mộng Khách Nhập Thế** | Yêu thế giới kiếm hiệp/cổ trang/tiên hiệp/trinh thám, muốn “sống trong truyện” | Được bước vào đúng thế giới yêu thích |
| **Kẻ Cải Mệnh** | Bị ám ảnh bởi các khoảnh khắc định mệnh trong truyện | Vào đúng mốc sự kiện và làm khác đi |
| **Tác Giả Đồng Sáng Tạo** | Thích viết nhưng thiếu thời gian/kỷ luật | Biến phiên chơi thành một thiên truyện hoàn chỉnh |
| **Người Chơi Role-Heavy** | Quan tâm đến thân phận, quan hệ, xưng hô, cảnh giới, phe phái | Sống đúng một vai trong world |
| **Nhà Sưu Tầm Kiếp Sống** | Muốn chơi lại nhiều lần với nhiều xuất thân, timeline, vai trò khác nhau | Replay qua nhiều route và nhiều thân phận |

---

## 5. Product Principles

1. **Player agency là thật, nhưng không vượt luật thế giới**  
   Người chơi có thể nhập text tự do hoặc chọn option, nhưng mọi hành động đều phải được diễn giải và kiểm tra theo world rules, capability và scene constraints.

2. **World logic quan trọng hơn việc chiều người chơi**  
   RealmForge không thực hiện nguyên xi mọi câu lệnh của người chơi; RealmForge diễn giải ý định của người chơi thành hành động hợp logic trong thế giới.

3. **Identity matters**  
   Thân phận mà người chơi nhận được không phải cosmetic. Nó phải ảnh hưởng đến quan hệ, quyền lực, tri thức, ràng buộc, và hướng chơi.

4. **Timepoint entry là tính năng lõi**  
   Cùng một world nhưng vào ở mốc khác nhau phải tạo ra trải nghiệm khác nhau.

5. **World Source là nền tham chiếu, không phải định mệnh bắt buộc**  
   Tiểu thuyết gốc được dùng để tạo dữ liệu nền và xác định các tuyến phát triển tiềm năng, nhưng không ép session quay về y hệt nguyên tác.

6. **Mỗi phiên chơi phải có giá trị tiểu thuyết**  
   Kể cả khi là game loop, đầu ra vẫn phải đọc được như một tác phẩm.

7. **Narrative quality quan trọng ngang system correctness**  
   Không chấp nhận đổi văn hay lấy logic, hoặc đổi logic lấy văn hay; cả hai phải cùng đạt ngưỡng.

---

## 6. Product Scope

### 6.1 In-scope for v4.0

- Nhiều Official Worlds được tái cấu trúc từ tiểu thuyết nguồn
- Deep world generation pipeline
- Identity generation / origin suggestion system
- Timepoint-based session initialization
- World Source + Timepoint Snapshot + Player Graph
- Runtime multi-agent orchestration
- Tương tác bằng option A/B/C hoặc text tự do
- World rule enforcement cho mọi input
- Chronicle export thành bản truyện đọc lại
- Credit economy cơ bản
- Hạ tầng để sau này mở rộng sang Community Worlds

### 6.2 Out of scope for current ship target

- Marketplace thương mại hóa đầy đủ
- Cross-world traversal
- Mobile native app
- Voice-first interaction
- Rebirth / Life 2
- Canon Graph database riêng biệt

---

## 7. Core Differentiators

| Trụ cột | Mô tả |
|---|---|
| **AI World Reconstruction** | Deep agent tự tái cấu trúc tiểu thuyết thành world model có thể chơi được |
| **Identity Insertion Engine** | Hệ thống sinh và đề cử thân phận nhập thế cho người chơi |
| **Timepoint-Based Entry** | Người chơi có thể nhập vào đúng một mốc truyện cụ thể |
| **Player Graph Runtime** | Mỗi session có state graph riêng, lưu lịch sử, quan hệ, loyalty và hậu quả |
| **World Rule Enforcement** | Text input tự do nhưng luôn bị ràng buộc bởi luật thế giới, capability và scene constraints |
| **Interactive Novel Output** | Mỗi phiên chơi vừa là game vừa là tiểu thuyết để đọc lại |
| **Chronicle Layer** | Kết quả cuối có thể xuất thành một thiên truyện có cấu trúc |

---

## 8. Core Experience Loop

### 8.1 Flow tổng quan

1. Người chơi chọn thế giới
2. Người chơi nhập hồ sơ nhân vật cơ bản
3. Hệ thống sinh ra các thân phận nhập thế đề cử
4. Người chơi chọn hoặc reroll thân phận
5. Hệ thống load mốc truyện tương ứng và khởi tạo session
6. Người chơi chơi bằng option hoặc nhập text tự do
7. Hệ thống diễn giải ý định, kiểm tra tính hợp lệ theo world rule, mô phỏng hậu quả, rồi kể lại bằng văn truyện
8. Session tích lũy thành Chronicle

### 8.2 Player profile input

Người chơi có thể khai báo:
- tên nhân vật
- giới tính
- xu hướng tình cảm
- có bật 18+ hay không
- phong cách chơi mong muốn (quyền mưu / romance / sinh tồn / trưởng thành / trả thù / cày sức mạnh / phiêu lưu / comedy / dark)
- mức khó mong muốn

### 8.3 Identity suggestion

Sau khi nhận hồ sơ người chơi, hệ thống phải đề cử 3–5 **Incarnation Packages** phù hợp.

Ví dụ:
- nhập vào một canon NPC then chốt
- nhập vào phản diện hoặc đối thủ của nhân vật chính
- nhập vào một NPC phụ có chỗ đứng trong timeline
- nhập vào một NPC vô danh nhưng gần mốc biến cố lớn
- tạo một original insert role mới vào world

### 8.4 Reroll

Người chơi có thể reroll nếu chưa thích thân phận được đề cử. Reroll không nên ngẫu nhiên hoàn toàn, mà phải có điều kiện theo hồ sơ người chơi và fantasy mong muốn.

### 8.5 Gameplay turn loop

Mỗi lượt gồm:
1. Player chọn option hoặc nhập text tự do
2. Hệ thống parse intent
3. Hệ thống kiểm tra legality theo world rules và character capability
4. Director điều phối các subsystem cần thiết
5. Timeline / Relationship / NPC / World logic được reevaluate
6. Narrator kể thành đoạn truyện
7. State delta được commit vào Player Graph
8. Cuối lượt sinh ra các lựa chọn mới + tiếp tục cho nhập text tự do

---

## 9. World Generation System

### 9.1 Product goal

RealmForge không yêu cầu đội ngũ phải handcraft toàn bộ world bằng tay. Hệ thống cần có khả năng dùng AI để chuyển một tác phẩm nguồn thành dữ liệu world có thể chơi được.

### 9.2 World generation pipeline

RealmForge không nên cố gắng output toàn bộ thế giới trong một lần chạy lớn. Pipeline nên đi theo hướng **incremental world indexing + layered materialization**: trước hết xây **World Store** toàn cục của world, sau đó mới materialize các **Timepoint Snapshots**, identity pools và các view khác khi cần.

#### A. Source Archive & Chunking
Chuẩn hóa và chia nguồn thành các đơn vị nhỏ có metadata để phục vụ extraction và traceability:
- chapter / scene / đoạn hội thoại / lore paragraph
- arc / phase ước lượng
- involved entities sơ bộ
- tags như battle / politics / romance / training / lore

#### B. World Store Builder
Trích xuất và lưu vào **World Store** toàn cục của world:
- NPC
- phe phái
- địa điểm
- vật phẩm
- võ công / công pháp / kỹ năng
- world rules
- hệ thống sức mạnh / cảnh giới
- event definitions
- relation seeds

Nguyên tắc: thực thể tồn tại trong World Store **không phụ thuộc** vào snapshot time. Một NPC, item hoặc location có thể tồn tại trong World Store dù chưa active ở mốc truyện hiện tại.

#### C. Relationship Mapping
Trích xuất:
- thân sơ
- ân nghĩa
- thù hận
- loyalty
- romance seeds
- rivalry
- family ties
- latent arcs
- blocking conditions

#### D. Timeline Builder
Trích xuất:
- các sự kiện chính
- prerequisite giữa các sự kiện
- mốc chuyển pha
- causal chain
- các biến cố định mệnh
- event definitions dùng lại cho snapshot và runtime

#### E. Power / Capability Builder
Trích xuất:
- hệ thống cảnh giới / progression model
- capability baseline
- các giới hạn vật lý / pháp tắc world
- điều kiện ngoại lệ và giới hạn sử dụng công pháp / vật phẩm

#### F. Snapshot Builder
Sinh ra các **Timepoint Snapshots** tại các mốc quan trọng trong truyện.

Snapshot không lưu lại toàn bộ định nghĩa của world. Snapshot chỉ lưu **state overlay** tại mốc đó, ví dụ:
- NPC nào đang active
- quan hệ hiện tại giữa các NPC
- vật phẩm đang thuộc sở hữu của ai
- phe phái đang ở trạng thái nào
- cảnh giới / thực lực hiện tại
- bí mật nào đã lộ hoặc chưa lộ
- event nào đã xảy ra / đang pending
- các xung đột đang nóng

#### G. Identity Seed Builder
Sinh ra các xuất thân có thể nhập thế:
- hero role
- villain role
- secondary role
- unknown NPC role
- original insert role

#### H. World QA
Kiểm tra:
- consistency
- độ đủ dữ liệu cho gameplay
- timepoint coverage
- viability của identity suggestions
- tính đúng đắn giữa World Store và Snapshot overlays
- policy / legal flags

### 9.3 Output của world generation

Mỗi world phải sinh ra được:
- World Store
- Relationship seeds
- Event timeline / event definitions
- Timepoint Snapshots
- Identity candidate pool
- Tone guide
- World rule guide

---

## 10. World Data Architecture

RealmForge v4.0 không dùng Canon Graph database riêng. Mỗi world được cấu thành từ ba lớp dữ liệu chính.

### 10.1 World Store

Là **kho canon toàn cục** của thế giới, chứa đầy đủ thực thể và định nghĩa nền, không phụ thuộc vào snapshot time.

World Store gồm:
- lore nền
- NPC profiles
- phe phái
- địa điểm
- vật phẩm
- võ công / công pháp / kỹ năng
- world rules
- hệ thống sức mạnh
- timeline khung
- relation seeds
- event definitions
- tone guide

Nguyên tắc:
- một thực thể có thể tồn tại trong World Store dù chưa xuất hiện hoặc chưa active ở một mốc truyện cụ thể
- World Store lưu **entity existence** và **canon definitions**, không lưu state runtime của từng session
- World Store là nguồn sự thật nền cho Snapshot Builder, Identity Builder và Player Graph Builder

Định dạng đề xuất:
- markdown cho lore, tone, writing guidance
- JSON/YAML có cấu trúc cho entities, relations, events, rules, power system

### 10.2 Timepoint Snapshot

Là **state overlay** của world tại một mốc truyện cụ thể, không phải bản sao đầy đủ của cả thế giới.

Mỗi snapshot chỉ chứa dữ liệu biến đổi theo thời gian, ví dụ:
- NPC nào đang active
- current location / current faction alignment của NPC
- quan hệ hiện tại giữa các NPC
- phe phái đang ở trạng thái nào
- cảnh giới / thực lực hiện tại của các nhân vật then chốt
- vật phẩm / bí kíp / công pháp đang thuộc về ai
- bí mật nào đã lộ hoặc chưa lộ
- event nào đã xảy ra
- event nào đang pending
- các xung đột đang nóng

Nguyên tắc:
- Snapshot không định nghĩa lại NPC, item, location hay faction
- Snapshot chỉ tham chiếu tới các thực thể đã có trong World Store rồi gắn state tại mốc đó
- cùng một thực thể có thể có state khác nhau ở các snapshot khác nhau

### 10.3 Player Graph

Là đồ thị runtime của từng session.

Player Graph được khởi tạo bằng:

> **World Store + Timepoint Snapshot + Incarnation Package + entry modifiers**

Sau khi khởi tạo, Player Graph trở thành sự thật sống của session và tiếp tục thay đổi theo hành động người chơi thay vì quay về canon gốc.

Player Graph lưu:
- player state
- active NPCs
- relationships hiện tại
- world events đã xảy ra trong session
- loyalty / hostility / rumor states
- memories
- inventory / item ownership
- skill / cultivation state
- karma / consequence state
- history để export Chronicle

### 10.4 Design thesis

- **World Store** = tri thức nền và thực thể canon toàn cục
- **Timepoint Snapshot** = trạng thái của world tại mốc truyện đã chọn
- **Player Graph** = sự thật sống của session

---

## 11. Identity Insertion System

### 11.1 Core thesis

Người chơi không chỉ “chọn world rồi vào”. Hệ thống phải đưa cho họ một **kiếp sống có ý nghĩa gameplay và narrative**.

### 11.2 Identity types

1. **Canon Hero Role** — nhập vào một nhân vật lớn trong truyện
2. **Canon Villain / Antagonist Role** — nhập vào phản diện hoặc đối thủ
3. **Secondary Canon Role** — nhập vào nhân vật phụ có tên tuổi
4. **Unknown NPC Role** — nhập vào một nhân vật vô danh nhưng sống trong world
5. **Original Insert Role** — một nhân vật mới được cài vào world

### 11.3 Incarnation Package

Mỗi gói nhập thế cần chứa:
- world
- timepoint
- identity
- role type
- faction ties
- current obligations
- hidden secrets
- current relationships
- current strength / realm / status
- core tension
- immediate risks

### 11.4 Identity suggestion requirements

Identity suggestion phải dựa trên:
- hồ sơ player
- fantasy mong muốn
- mức khó
- trọng tâm chơi (romance, quyền mưu, chiến đấu, growth, dark, comedy...)
- mức độ gần mốc biến cố lớn
- butterfly potential

### 11.5 Reroll design

Reroll không được là random thuần. Nó phải là **goal-conditioned reroll**. Ví dụ, nếu người chơi thích quyền mưu + drama phản diện + không quá yếu, hệ thống phải ưu tiên đề cử thân phận gần trung tâm quyền lực và có tension cao.

---

## 12. Timepoint-Based Session Initialization

### 12.1 Core rule

Player Graph không được khởi tạo từ một “world mặc định” cố định, và cũng không được khởi tạo chỉ từ snapshot đơn lẻ.

> **Player Graph = World Store + Snapshot tại thời điểm được chọn + biến thể theo entry mode + Incarnation Package của người chơi**

### 12.2 Game start flow

1. Người chơi chọn world
2. Người chơi nhập hồ sơ người chơi
3. System generate identity candidates
4. Người chơi chọn hoặc reroll identity
5. System load World Store của world đó
6. System load Timepoint Snapshot tương ứng
7. System bootstrap Player Graph bằng cách hợp nhất World Store + Snapshot
8. System áp các modifiers từ Incarnation Package
9. Director mở opening scene

### 12.3 Requirements

- cùng một world nhưng khác timepoint phải cho trạng thái khởi đầu khác nhau
- cùng một identity nhưng ở các mốc khác nhau phải có quan hệ, strength và tension khác nhau
- opening scene phải phản ánh đúng snapshot + thân phận + lựa chọn nhập thế

---

## 13. Input & Action Resolution System

### 13.1 Input modes

Người chơi có 2 cách tương tác:

#### A. Suggested options
- 3–4 lựa chọn A/B/C/D
- dùng để dẫn dắt nhịp truyện
- giảm ma sát cho người chơi
- giúp world luôn có hướng phát triển hợp logic

#### B. Free-text input
- cho agency cao hơn
- cho phép player thử các ý định ngoài gợi ý
- phải đi qua hệ thống Intent → Rule Check → Outcome

### 13.2 Core rule

Player text input là **ý định**, không phải mệnh lệnh tuyệt đối cho thế giới phải chiều theo.

Ví dụ:
- “Ta bay qua tường” trong world không có bay → không được auto thành công
- “Ta dùng phép hỏa cầu” trong Tam Quốc bình thường → phải fail hoặc reinterpret

### 13.3 Action resolution pipeline

1. **Intent Parse** — hiểu ý định thật sự của player
2. **World Rule Check** — hành động này có hợp với luật thế giới không?
3. **Capability Check** — player có đủ năng lực / vật phẩm / vị thế không?
4. **Scene Constraint Check** — có ràng buộc tình huống nào chặn không?
5. **Resolution** — valid / partially valid / invalid-but-reinterpretable / invalid
6. **Narrative Outcome** — kể kết quả thành truyện thay vì từ chối máy móc

### 13.4 Design principle

RealmForge không được trả lời kiểu “Hành động không hợp lệ” một cách khô khan nếu có thể kể nó thành một thất bại, một diễn giải lại, hoặc một hậu quả phù hợp với thế giới.

---

## 14. Relationship System

### 14.1 Design principle

RealmForge không xem tình cảm hay quan hệ là nhị phân “có/không”. Quan hệ là một quá trình phát triển theo lịch sử, biến cố, ràng buộc xã hội và tuyến phát triển nền từ World Source.

### 14.2 Data in World Source

World Source cần lưu cho các cặp quan hệ quan trọng:
- trạng thái hiện tại ở từng mốc
- relation seeds / latent arcs
- event triggers
- blocking conditions
- tone của quan hệ
- mức độ mong manh nếu timeline bị lệch

### 14.3 Data in Player Graph

Player Graph lưu:
- familiarity
- trust
- respect
- attraction
- resentment
- dependency
- loyalty
- current relation state
- shared history events
- active constraints
- divergence level

### 14.4 Core rule

World Source chỉ cung cấp **tuyến phát triển nền**, không ép outcome cuối cùng.

Nếu session đã tạo ra một tuyến tình cảm, tuyến trung thành hoặc tuyến thù hận mới, hệ thống phải reevaluate tuyến gốc thay vì auto-apply nó.

### 14.5 Outcome design

Tại các mốc truyện quan trọng, outcome quan hệ có thể là:
- giữ tuyến gốc
- đổi sang tuyến với player
- đổi thành tri kỷ / kính trọng / day dứt
- tam giác tình cảm
- loyalty split
- betrayal
- bi kịch hoặc tuyến bỏ lỡ

---

## 15. Timeline System

### 15.1 Design principle

Hệ thống không chỉ dựa vào số turn để biết “hiện tại là lúc nào”.

Nó phải đánh giá đồng thời:
- **Session Time** — session đang ở turn nào, date nào
- **Current World Alignment** — thế giới hiện tại đang gần mốc truyện nào nhất
- **Divergence State** — session đã lệch dữ liệu nền bao nhiêu

### 15.2 Event model

Mỗi event quan trọng phải có trạng thái:
- pending
- triggerable
- invalidated
- replaced

### 15.3 Core rule

Đến một mốc truyện không có nghĩa là event gốc tự động xảy ra. Nó chỉ có nghĩa là hệ thống phải **reevaluate xem event đó còn hợp lệ hay không**.

Ví dụ:
- nếu player thu phục Hứa Chử sớm hơn Tào Tháo, thì tại mốc “Hứa Chử đáng lẽ về Tào Tháo”, event gốc có thể bị invalidated hoặc bị thay bằng event mới.

---

## 16. Multi-Agent Runtime Architecture

### 16.1 Runtime agents

1. **Director Agent** — điều phối turn
2. **Memory & State Agent** — đọc World Source, Snapshot, Player Graph
3. **Identity Context Agent** — giữ logic của thân phận nhập thế
4. **Action Legality Agent** — parse intent và kiểm tra world rule/capability/scene constraint
5. **Timeline & Event Agent** — reevaluate timeline và future events
6. **Relationship Agent** — quản lý tình cảm / loyalty / hostility / route competition
7. **NPC Actor Agent** — quyết định NPC làm gì, biết gì, nói gì
8. **World Simulator Agent** — xử lý hậu quả logic
9. **Narrator Agent** — kể thành văn truyện
10. **Tag / State Commit Agent** — biến kết quả thành state delta / command tags
11. **Auditor Agent** — bắt lỗi logic / OOC / anti-omniscience / format

### 16.2 Authoring agents / pipelines

1. **Deep World Agent** — world reconstruction pipeline
2. **Origin Generator Agent** — identity suggestion / incarnation package generation
3. **World QA Agent** — consistency và quality review

---

## 17. Narrative System

### 17.1 Narrative goal

RealmForge không chỉ là state machine, mà phải tạo ra cảm giác “đang đọc một cuốn truyện sống”.

### 17.2 Narrative architecture

- **Act structure**: phiên chơi chia theo các giai đoạn tension tăng dần
- **Beat generation**: tạo các nhịp kịch phù hợp với thân phận, timepoint và divergence
- **Consequence tracking**: ghi nhận hậu quả dài hạn
- **Character continuity**: NPC phản ứng theo lịch sử, thế giới, thân phận và mốc truyện hiện tại
- **Chronicle shaping**: mỗi lượt phải có thể ghép thành chương truyện về sau

### 17.3 Narrative quality bar

Mỗi lượt cần đạt tối thiểu:
- có tiến triển truyện hoặc cảm xúc
- có phản ứng hợp logic với hành động player
- không lặp vô nghĩa
- không OOC nghiêm trọng
- không lộ tri thức trái với điểm nhìn
- có chất văn đủ để đọc mượt như prose

---

## 18. Chronicle System

### 18.1 Product purpose

Chronicle là lớp giá trị hậu trải nghiệm: biến một phiên chơi dài thành một thành phẩm đọc lại được.

### 18.2 Pipeline

Turn logs → scene grouping → chapter assembly → prose smoothing → metadata generation → export

### 18.3 MVP requirement

- xuất được Markdown và PDF
- có chapter breaks hợp lý
- giữ continuity cơ bản
- có title, synopsis, tags, ending summary
- giữ được logic thân phận nhập thế và divergence route

### 18.4 Future expansion

- ePub export
- cover art refinement
- public sharing
- marketplace monetization

---

## 19. Credit Economy

### 19.1 Product role

Credit economy tồn tại để:
- kiểm soát chi phí inference
- định giá world generation
- định giá reroll / export / premium sessions
- hỗ trợ future marketplace

### 19.2 Draft structure

| Hành động | Credit dự kiến |
|---|---|
| Chơi Official World | 5–10 |
| Reroll identity | 0–2 tùy thiết kế |
| Tạo Custom World bằng prompt | 30–50 |
| Tạo Custom World bằng novel upload | 50–100 |
| Export Chronicle | gộp trong session hoặc tính riêng |

### 19.3 Requirement

Mỗi action trong economy phải gắn được với cost model thực tế, không chỉ là số ước lệ.

---

## 20. Quality Metrics

### 20.1 Product metrics

- Turn 10 retention
- Turn 30 retention
- Session completion rate
- Chronicle export rate
- Replay rate by world
- Replay rate by identity type
- Reroll usage rate
- Timepoint entry usage rate

### 20.2 Narrative metrics

- continuity error rate
- OOC rate của NPC
- % turns có meaningful progression
- % sessions có divergence moment nổi bật
- user-rated story quality
- user-rated immersion quality
- relationship progression quality
- identity fit satisfaction

### 20.3 System metrics

- median latency per turn
- p95 latency per turn
- cost per session
- snapshot load success rate
- event invalidation correctness
- auditor rejection rate

### 20.4 World generation metrics

- world reconstruction quality score
- timepoint coverage score
- identity suggestion relevance score
- authoring time saved vs handcrafted workflow

---

## 21. MVP / Phase Plan

### Phase A — Foundational World Engine
- World Source foundation
- Snapshot system
- Player Graph runtime
- 1–2 Official Worlds generated + curated
- identity suggestion prototype
- basic turn engine
- Chronicle export cơ bản

### Phase B — Identity & Timeline Depth
- nhiều identity types hơn
- reroll logic tốt hơn
- timeline/event reevaluation hoàn chỉnh
- relationship system tốt hơn
- multiple timepoint entry per world

### Phase C — Multi-World Scale
- thêm nhiều Official Worlds
- cải thiện deep world generation
- world QA tooling
- custom world creation internal tools

### Phase D — Creator Platform & Publishing Layer
- custom worlds
- community worlds
- public sharing
- marketplace

---

## 22. Risks

### 22.1 Narrative risk
- output dài nhưng nhạt
- NPC mất bản sắc qua lượt dài
- người chơi có cảm giác agency giả
- quan hệ tiến triển quá nhanh hoặc quá gượng

### 22.2 System risk
- multi-agent orchestration quá đắt hoặc chậm
- Player Graph complexity tăng mạnh theo số turn
- world generation tạo data nông hoặc mâu thuẫn
- snapshot sai làm khởi tạo session lệch logic
- identity suggestion hấp dẫn trên giấy nhưng không dẫn đến gameplay đủ sâu

### 22.3 Product risk
- người dùng thích ý tưởng nhưng không chơi đủ lâu
- multi-world làm team phân tán, thiếu polish ở từng world
- timepoint entry quá hay về concept nhưng khó giải thích UX
- chronicle hay về concept nhưng ít người thực sự đọc lại

### 22.4 Policy / legal risk
- nội dung nhạy cảm trong user-generated worlds
- tranh chấp bản quyền với nguồn không rõ ràng
- commercialization của chronicle cần policy rõ ràng

---

## 23. Open Questions

1. Ship đầu nên có bao nhiêu Official Worlds?
2. Identity suggestion nên có bao nhiêu loại vai ở lần đầu ship?
3. Reroll identity có nên miễn phí hay giới hạn?
4. Có nên cho player nhập vào bất kỳ canon NPC nào hay chỉ whitelist một số vai?
5. Snapshot density nên dày tới mức nào để vừa linh hoạt vừa không quá tốn chi phí authoring?
6. Chronicle export nên là mặc định hay premium action?
7. World generation nên fully automated hay luôn có human curation cho Official Worlds?

---

## 24. Final Product Thesis

RealmForge không chỉ là một AI roleplay app, cũng không chỉ là một writing assistant. Đây là một **AI-native reincarnation fiction engine**, nơi AI đọc tiểu thuyết, tái cấu trúc nó thành thế giới sống, chọn cho người chơi một kiếp sống có ý nghĩa, rồi để họ bước vào đúng khoảnh khắc định mệnh để sống thành một nhánh truyện mới.

Nếu thành công, RealmForge sẽ khiến người dùng không còn chỉ “chat với nhân vật”, mà thật sự **đầu thai vào một kiếp sống trong truyện** — và mang kiếp sống ấy ra khỏi game dưới dạng một tác phẩm có thể đọc lại.


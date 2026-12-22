/* ==========================================================================
   CẤU HÌNH NỘI DUNG — chỉ cần sửa file này khi muốn thay lời nhắn / ảnh / câu hỏi
   ==========================================================================
   - Ảnh nằm trong: site/assets/images/
   - Mỗi slide dùng 2 ảnh. Thả ảnh vào site/assets/images/ rồi điền tên file vào "src".
     Ví dụ: src: "moment-01.webp"  (hỗ trợ .webp, .jpg, .png)
     Khuyến nghị: WebP tỉ lệ 3:4 (720×960), mỗi ảnh dưới ~150KB cho web nhẹ & nét.
     (Xem README.md để biết cách thay ảnh nhanh.)
   - decor.peek : "reindeer" | "snowman" | "santa"   (nhân vật thò đầu sau thiệp)
   - decor.edge : "gift" | "candy" | "tree"          (sticker ở góc thiệp)
   ========================================================================== */

window.INVITE_CONFIG = {
  slides: [
    {
      kicker: "01",
      title: "Từ ngày có em…",
      message:
        "Cảm ơn em vì đã đến, làm những ngày bình thường của anh trở nên thật đáng nhớ. Mỗi khoảnh khắc bên em, anh đều muốn giữ lại thật lâu.",
      photos: [
        {
          src: "moment-01.webp",
          alt: "Ảnh kỷ niệm của hai đứa mình",
          caption: "Mình của nhau",
          position: "50% 45%"
        },
        {
          src: "moment-02.webp",
          alt: "Ảnh kỷ niệm của hai đứa mình",
          caption: "Ngày thật đẹp",
          position: "50% 42%"
        }
      ],
      decor: { peek: "reindeer", edge: "gift" }
    },
    {
      kicker: "02",
      title: "Mình đã đi thật nhiều nơi…",
      message:
        "…và anh thích nhất là được cùng em khám phá những điều mới. Đi đâu cũng được, miễn là có em ở bên cạnh.",
      photos: [
        {
          src: "moment-03.webp",
          alt: "Ảnh kỷ niệm của hai đứa mình",
          caption: "Bạn đồng hành của anh",
          position: "50% 50%"
        },
        {
          src: "moment-04.webp",
          alt: "Ảnh kỷ niệm của hai đứa mình",
          caption: "Người anh thương",
          position: "50% 50%"
        }
      ],
      decor: { peek: "snowman", edge: "candy" }
    },
    {
      kicker: "03",
      title: "Noel này, anh muốn…",
      message:
        "…mùa Giáng sinh này có thêm thật nhiều kỷ niệm bên em. Và anh có một điều nhỏ muốn hỏi em ở ngay sau đây.",
      photos: [
        {
          src: "moment-05.webp",
          alt: "Ảnh kỷ niệm mùa Noel của hai đứa mình",
          caption: "Cô gái của anh",
          position: "50% 42%"
        },
        {
          src: "moment-06.webp",
          alt: "Ảnh kỷ niệm mùa Noel của hai đứa mình",
          caption: "Chàng trai của em",
          position: "50% 42%"
        }
      ],
      decor: { peek: "santa", edge: "tree" }
    }
  ],

  /* Chữ giao diện nhỏ */
  ui: {
    stampText: "NOEL",
    stampIcon: "tree",
    nextLabel: "Tiếp tục",
    nextLabelLast: "Nghe anh hỏi nè"
  },

  /* Màn hỏi */
  proposal: {
    eyebrow: "Điều cuối cùng anh muốn hỏi",
    title: "Em ơi, đi chơi Noel với anh nhé?",
    subtitle: "Không cần quà cáp gì đâu, chỉ cần em đồng ý thôi.",
    plan: [
      { label: "Lúc nào?", value: "Tối Noel" },
      { label: "Đi đâu?", value: "Forza Pizza" },
      { label: "Còn lại?", value: "Anh lo hết" }
    ],
    yesLabel: "Có, đi thôi",
    noLabel: "Không",
    /* Câu chữ đổi theo số lần bấm nút Không (0 → 10) */
    captions: [
      "Em bấm thử xem… nút Có đang chờ kìa!",
      "Ơ… nút Có tự nhiên to ra một tí rồi!",
      "Nút Có vẫn đang lớn thêm đó nha…",
      "Em chắc chắn chưa? Nút Có to lắm rồi!",
      "Nút Không vẫn bấm được, nhưng mà…",
      "Nút Có đang tiến lại gần nút Không rồi!",
      "Hay là mình đổi ý sớm cho lành nhỉ?",
      "Nút Có sắp ăn hết chỗ rồi đó nha…",
      "Còn 2 lần bấm nữa là nút Không biến mất đó!",
      "Lần cuối nha, nút Không sắp bị ăn mất rồi!",
      "Nút Không đã bị nút Có ăn mất rồi!"
    ],
    backLabel: "Xem lại lời nhắn"
  },

  /* Màn kết khi bấm Có */
  answer: {
    eyebrow: "Đã chốt kèo",
    title: "Yayyy! Hẹn em Noel nhé!",
    message:
      "Nhớ mặc ấm, sửa soạn thật xinh, còn lại để anh lo nha.",
    plan: [
      { label: "Dịp", value: "Noel" },
      { label: "Có ai?", value: "Có em" },
      { label: "Có gì?", value: "Có anh" }
    ],
    note: "",
    replayLabel: "Xem lại từ đầu"
  },

  /* Số lần bấm nút Không để nút Có "ăn" nút Không */
  noGrowthSteps: 10
};

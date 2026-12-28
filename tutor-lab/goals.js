const goals = [
  {
    "id": "carry",
    "concept": "o1-add-basic",
    "topic": "as-add-transfer",
    "facet": "10のまとまりと残りを合わせる",
    "prerequisite": {
      "concept": "o1-compose10",
      "topic": "a-complement",
      "edge": "hard",
      "stage": "make-ten/1"
    },
    "cues": {
      "remainder": "残りと10の両方に印を付ける。",
      "tenOnly": "10にした後に残っているブロックを指す。"
    },
    "notProven": [
      "自由な方略説明",
      "保持",
      "学習到達"
    ]
  },
  {
    "id": "division",
    "concept": "o3-div-meaning",
    "topic": "b-share",
    "facet": "等分除と包含除で求める量を区別する",
    "prerequisite": {
      "concept": "m-equalgroups",
      "topic": "tb-m-equalgroups",
      "edge": "bridge",
      "stage": "g2-factor-pairs/1"
    },
    "cues": {
      "divisorAsAnswer": "人数／一組分と、求める数を分けて図で示す。",
      "roleSwap": "同じ式を配る図と囲む図で切り替える。"
    },
    "notProven": [
      "現物の配り方",
      "わり算全般の理解"
    ]
  },
  {
    "id": "fraction",
    "concept": "f5-frac-addsub-diffden",
    "topic": "c-add",
    "facet": "同じ大きさの小片にそろえて異分母分数を足す",
    "prerequisite": {
      "concept": "f5-common-denom",
      "topic": "c-common",
      "edge": "hard",
      "stage": "fraction-add-subtract/3"
    },
    "cues": {
      "addAcross": "二本の帯の1をそろえ、分割の大きさを比べる。",
      "denominatorOnly": "分割を細かくした後、色をぬった小片の数も数え直す。"
    },
    "notProven": [
      "異分母の引き算",
      "別場面への一般化",
      "自由な説明"
    ]
  }
]

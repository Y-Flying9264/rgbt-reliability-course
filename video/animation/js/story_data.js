// Auto-generated from verified v2.1 report & conditional_reliability_bins.csv
window.STORY_DATA = {
  "meta": {
    "title": "模态退化下的 RGB-T 语义分割与预测可靠性研究",
    "subtitle": "《高级人工智能》课程研究型项目 · SwiftFormer-CMX+ · MFNet (Batch00–Batch13)",
    "val_count": 392,
    "test_count": 393
  },
  "degradation_curves": {
    "labels": [
      "CLEAN",
      "L1",
      "L2",
      "L3"
    ],
    "val": {
      "rgb_dark": [
        59.53,
        59.36,
        58.01,
        55.53
      ],
      "rgb_blur": [
        59.53,
        60.17,
        58.2,
        50.16
      ],
      "t_noise": [
        59.53,
        56.75,
        53.8,
        49.55
      ]
    },
    "test": {
      "rgb_dark": [
        54.46,
        54.53,
        53.77,
        51.91
      ],
      "rgb_blur": [
        54.46,
        54.07,
        51.43,
        46.34
      ],
      "t_noise": [
        54.46,
        52.58,
        47.01,
        42.2
      ]
    },
    "val_dn_tnoise_miou8": {
      "labels": [
        "CLEAN",
        "L1",
        "L2",
        "L3"
      ],
      "day": [
        53.87,
        53.18,
        51.86,
        48.71
      ],
      "night": [
        52.13,
        46.77,
        41.4,
        34.98
      ]
    }
  },
  "confidence_gap": {
    "labels": [
      "CLEAN",
      "强RGB暗化",
      "强RGB模糊",
      "强热噪声 L3"
    ],
    "target_acc": [
      77.72,
      74.87,
      68.83,
      65.09
    ],
    "mean_msp": [
      94.69,
      94.27,
      93.3,
      93.66
    ],
    "ece_v": [
      0.0169,
      0.0187,
      0.0228,
      0.0246
    ],
    "ece_f": [
      0.1697,
      0.194,
      0.2447,
      0.2857
    ],
    "miss_ratio_of_err": [
      89.35,
      90.8,
      92.5,
      94.45
    ],
    "case_01142N": {
      "clean_target_acc": 66.39,
      "l3_target_acc": 0.0,
      "l3_full_acc": 99.17,
      "l3_err_msp": 97.75
    }
  },
  "restoration_and_residual": {
    "test_l3_chain": [
      {
        "name": "RAW 基础模型",
        "miou9": 42.2,
        "delta": 0.0,
        "params": "+0",
        "bg_fp": 0.433,
        "ece_f_t1": 0.2666,
        "ece_f_tsf": 0.0784
      },
      {
        "name": "自适应维纳恢复",
        "miou9": 47.31,
        "delta": 5.11,
        "params": "+0 (无训练)",
        "bg_fp": 0.559,
        "ece_f_t1": 0.2121,
        "ece_f_tsf": 0.0362
      },
      {
        "name": "A · 固定高斯恢复",
        "miou9": 47.54,
        "delta": 5.34,
        "params": "+0 (无训练)",
        "bg_fp": 0.586,
        "ece_f_t1": 0.2077,
        "ece_f_tsf": 0.0407
      },
      {
        "name": "C · 昼夜条件残差",
        "miou9": 49.39,
        "delta": 7.19,
        "params": "+9,234 (γ=0.75)",
        "bg_fp": 0.715,
        "ece_f_t1": 0.1784,
        "ece_f_tsf": 0.0165
      },
      {
        "name": "B · 统一线性残差",
        "miou9": 50.47,
        "delta": 8.27,
        "params": "+4,617 (γ=1.0)",
        "bg_fp": 0.792,
        "ece_f_t1": 0.16,
        "ece_f_tsf": 0.0116
      }
    ],
    "pixel_decomposition_vs_A": {
      "B": {
        "target_fix": 377210,
        "bg_fix": 17969,
        "target_break": -13311,
        "new_bg_fp": -248761,
        "net": 133107
      },
      "C": {
        "target_fix": 250196,
        "bg_fix": 4111,
        "target_break": -6182,
        "new_bg_fp": -148673,
        "net": 99452
      }
    },
    "bootstrap_ci_vs_A": [
      {
        "label": "CLEAN · B−A",
        "val": -0.3686,
        "lo": -0.6561,
        "hi": -0.0964,
        "family": "B"
      },
      {
        "label": "CLEAN · C−A",
        "val": -0.0154,
        "lo": -0.1754,
        "hi": 0.1344,
        "family": "C"
      },
      {
        "label": "L2 · B−A",
        "val": 1.7117,
        "lo": 1.3562,
        "hi": 2.1231,
        "family": "B"
      },
      {
        "label": "L2 · C−A",
        "val": 1.1051,
        "lo": 0.8091,
        "hi": 1.385,
        "family": "C"
      },
      {
        "label": "L3 · B−A",
        "val": 2.9279,
        "lo": 2.4242,
        "hi": 3.4533,
        "family": "B"
      },
      {
        "label": "L3 · C−A",
        "val": 1.8545,
        "lo": 1.5096,
        "hi": 2.1883,
        "family": "C"
      }
    ]
  },
  "conditional_mismatch": {
    "models": [
      {
        "id": "A",
        "name": "A 高斯基础",
        "pooled_ece": 0.0407,
        "day_ece": 0.074,
        "night_ece": 0.2536,
        "weighted_ece": 0.1321,
        "cancel": 0.0914,
        "day_acc": 86.76,
        "day_msp": 79.36,
        "night_acc": 47.09,
        "night_msp": 72.44
      },
      {
        "id": "B",
        "name": "B 统一残差",
        "pooled_ece": 0.0116,
        "day_ece": 0.0834,
        "night_ece": 0.1384,
        "weighted_ece": 0.1012,
        "cancel": 0.0896,
        "day_acc": 88.7,
        "day_msp": 80.37,
        "night_acc": 55.94,
        "night_msp": 69.77
      },
      {
        "id": "C",
        "name": "C 条件残差",
        "pooled_ece": 0.0165,
        "day_ece": 0.0712,
        "night_ece": 0.1789,
        "weighted_ece": 0.1061,
        "cancel": 0.0896,
        "day_acc": 87.94,
        "day_msp": 80.82,
        "night_acc": 53.28,
        "night_msp": 71.17
      }
    ],
    "bins": {
      "A": {
        "ALL": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.51667,
            "conf": 0.19096,
            "mass": 1e-05,
            "count": 60
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.25863,
            "conf": 0.25022,
            "mass": 0.00046,
            "count": 3971
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.35875,
            "conf": 0.30853,
            "mass": 0.00473,
            "count": 41143
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.40302,
            "conf": 0.37178,
            "mass": 0.01505,
            "count": 131032
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.46568,
            "conf": 0.4383,
            "mass": 0.03674,
            "count": 319890
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.51797,
            "conf": 0.50091,
            "mass": 0.06673,
            "count": 580954
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.57802,
            "conf": 0.56694,
            "mass": 0.07117,
            "count": 619610
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.64227,
            "conf": 0.63395,
            "mass": 0.07742,
            "count": 673983
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.69325,
            "conf": 0.70089,
            "mass": 0.08959,
            "count": 779963
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.73903,
            "conf": 0.76784,
            "mass": 0.10822,
            "count": 942184
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.78965,
            "conf": 0.83514,
            "mass": 0.14366,
            "count": 1250680
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.84411,
            "conf": 0.90194,
            "mass": 0.20035,
            "count": 1744276
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.8827,
            "conf": 0.96047,
            "mass": 0.18588,
            "count": 1618309
          }
        ],
        "D": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.51667,
            "conf": 0.19096,
            "mass": 1e-05,
            "count": 60
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.25512,
            "conf": 0.24928,
            "mass": 0.00058,
            "count": 3418
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.37554,
            "conf": 0.30762,
            "mass": 0.00527,
            "count": 31014
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.44317,
            "conf": 0.37111,
            "mass": 0.01432,
            "count": 84316
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.53347,
            "conf": 0.43761,
            "mass": 0.03107,
            "count": 182903
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.60758,
            "conf": 0.50088,
            "mass": 0.05221,
            "count": 307389
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.70077,
            "conf": 0.56713,
            "mass": 0.05672,
            "count": 333908
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.78115,
            "conf": 0.63426,
            "mass": 0.06488,
            "count": 381958
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.84186,
            "conf": 0.70117,
            "mass": 0.07923,
            "count": 466442
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.88444,
            "conf": 0.76818,
            "mass": 0.10167,
            "count": 598560
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.91956,
            "conf": 0.83549,
            "mass": 0.1444,
            "count": 850070
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.94781,
            "conf": 0.9025,
            "mass": 0.22061,
            "count": 1298728
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.96889,
            "conf": 0.96104,
            "mass": 0.22902,
            "count": 1348233
          }
        ],
        "N": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.28029,
            "conf": 0.25601,
            "mass": 0.0002,
            "count": 553
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.30734,
            "conf": 0.31132,
            "mass": 0.00359,
            "count": 10129
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.33055,
            "conf": 0.37298,
            "mass": 0.01657,
            "count": 46716
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.37517,
            "conf": 0.43922,
            "mass": 0.04859,
            "count": 136987
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.41729,
            "conf": 0.50093,
            "mass": 0.09704,
            "count": 273565
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.43455,
            "conf": 0.56672,
            "mass": 0.10135,
            "count": 285702
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.46062,
            "conf": 0.63356,
            "mass": 0.10359,
            "count": 292025
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.47215,
            "conf": 0.70046,
            "mass": 0.11121,
            "count": 313521
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.48573,
            "conf": 0.76724,
            "mass": 0.12189,
            "count": 343624
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.51398,
            "conf": 0.8344,
            "mass": 0.14211,
            "count": 400610
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.54183,
            "conf": 0.90031,
            "mass": 0.15805,
            "count": 445548
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.45242,
            "conf": 0.95763,
            "mass": 0.0958,
            "count": 270076
          }
        ]
      },
      "B": {
        "ALL": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.31034,
            "conf": 0.19159,
            "mass": 0.0,
            "count": 29
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.31225,
            "conf": 0.24966,
            "mass": 0.00054,
            "count": 4679
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.34788,
            "conf": 0.30863,
            "mass": 0.00555,
            "count": 48293
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.40194,
            "conf": 0.3715,
            "mass": 0.01745,
            "count": 151921
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.46686,
            "conf": 0.43769,
            "mass": 0.04151,
            "count": 361427
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.52398,
            "conf": 0.50075,
            "mass": 0.06864,
            "count": 597610
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.58505,
            "conf": 0.56693,
            "mass": 0.07326,
            "count": 637766
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.64892,
            "conf": 0.63383,
            "mass": 0.07799,
            "count": 678976
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.71352,
            "conf": 0.70083,
            "mass": 0.08709,
            "count": 758227
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.7778,
            "conf": 0.76767,
            "mass": 0.1031,
            "count": 897632
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.84406,
            "conf": 0.83499,
            "mass": 0.13132,
            "count": 1143322
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.90958,
            "conf": 0.90218,
            "mass": 0.18435,
            "count": 1604931
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.96633,
            "conf": 0.96254,
            "mass": 0.20919,
            "count": 1821242
          }
        ],
        "D": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.36,
            "conf": 0.19069,
            "mass": 0.0,
            "count": 25
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.31139,
            "conf": 0.25001,
            "mass": 0.00052,
            "count": 3054
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.37155,
            "conf": 0.30784,
            "mass": 0.00498,
            "count": 29318
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.46387,
            "conf": 0.37083,
            "mass": 0.01418,
            "count": 83483
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.54402,
            "conf": 0.43739,
            "mass": 0.0299,
            "count": 176046
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.62079,
            "conf": 0.50087,
            "mass": 0.04924,
            "count": 289875
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.71235,
            "conf": 0.56717,
            "mass": 0.05388,
            "count": 317183
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.79135,
            "conf": 0.63421,
            "mass": 0.06093,
            "count": 358719
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.85645,
            "conf": 0.70132,
            "mass": 0.07348,
            "count": 432561
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.90115,
            "conf": 0.76823,
            "mass": 0.09547,
            "count": 562030
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.92917,
            "conf": 0.83553,
            "mass": 0.13461,
            "count": 792452
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.96235,
            "conf": 0.90282,
            "mass": 0.20871,
            "count": 1228693
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.98552,
            "conf": 0.9633,
            "mass": 0.27409,
            "count": 1613560
          }
        ],
        "N": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.0,
            "conf": 0.19721,
            "mass": 0.0,
            "count": 4
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.31385,
            "conf": 0.24899,
            "mass": 0.00058,
            "count": 1625
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.3113,
            "conf": 0.30986,
            "mass": 0.00673,
            "count": 18975
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.3264,
            "conf": 0.37231,
            "mass": 0.02428,
            "count": 68438
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.39358,
            "conf": 0.43798,
            "mass": 0.06576,
            "count": 185381
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.43278,
            "conf": 0.50064,
            "mass": 0.10916,
            "count": 307735
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.4591,
            "conf": 0.56669,
            "mass": 0.11372,
            "count": 320583
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.48938,
            "conf": 0.63342,
            "mass": 0.1136,
            "count": 320257
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.52367,
            "conf": 0.70018,
            "mass": 0.11552,
            "count": 325666
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.57123,
            "conf": 0.76673,
            "mass": 0.11905,
            "count": 335602
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.65184,
            "conf": 0.83379,
            "mass": 0.12446,
            "count": 350870
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.73724,
            "conf": 0.90011,
            "mass": 0.13346,
            "count": 376238
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.81724,
            "conf": 0.95663,
            "mass": 0.07367,
            "count": 207682
          }
        ]
      },
      "C": {
        "ALL": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.34783,
            "conf": 0.1895,
            "mass": 0.0,
            "count": 23
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.2626,
            "conf": 0.2498,
            "mass": 0.0005,
            "count": 4345
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.33649,
            "conf": 0.30867,
            "mass": 0.00488,
            "count": 42503
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.39178,
            "conf": 0.37159,
            "mass": 0.01577,
            "count": 137262
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.4594,
            "conf": 0.43789,
            "mass": 0.03755,
            "count": 326901
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.5217,
            "conf": 0.50088,
            "mass": 0.0652,
            "count": 567652
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.57738,
            "conf": 0.56692,
            "mass": 0.06881,
            "count": 599093
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.63324,
            "conf": 0.63388,
            "mass": 0.07501,
            "count": 653033
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.69458,
            "conf": 0.70085,
            "mass": 0.08522,
            "count": 741948
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.75381,
            "conf": 0.76789,
            "mass": 0.10233,
            "count": 890876
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.81615,
            "conf": 0.83519,
            "mass": 0.13431,
            "count": 1169280
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.88063,
            "conf": 0.90219,
            "mass": 0.19314,
            "count": 1681482
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.94207,
            "conf": 0.96238,
            "mass": 0.21728,
            "count": 1891657
          }
        ],
        "D": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.36364,
            "conf": 0.18925,
            "mass": 0.0,
            "count": 22
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.25786,
            "conf": 0.24927,
            "mass": 0.00053,
            "count": 3118
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.37821,
            "conf": 0.30774,
            "mass": 0.00439,
            "count": 25851
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.45805,
            "conf": 0.37103,
            "mass": 0.01275,
            "count": 75046
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.53497,
            "conf": 0.43765,
            "mass": 0.02743,
            "count": 161456
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.6065,
            "conf": 0.50102,
            "mass": 0.04803,
            "count": 282758
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.69888,
            "conf": 0.56711,
            "mass": 0.05204,
            "count": 306331
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.77679,
            "conf": 0.63416,
            "mass": 0.05942,
            "count": 349786
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.84067,
            "conf": 0.70126,
            "mass": 0.07231,
            "count": 425673
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.88787,
            "conf": 0.76831,
            "mass": 0.094,
            "count": 553353
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.9218,
            "conf": 0.83576,
            "mass": 0.1347,
            "count": 793001
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.95032,
            "conf": 0.90284,
            "mass": 0.21481,
            "count": 1264570
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.97593,
            "conf": 0.96318,
            "mass": 0.2796,
            "count": 1646034
          }
        ],
        "N": [
          {
            "bin": 0,
            "center": 0.0333,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 1,
            "center": 0.1,
            "acc": null,
            "conf": null,
            "mass": 0.0,
            "count": 0
          },
          {
            "bin": 2,
            "center": 0.1667,
            "acc": 0.0,
            "conf": 0.19483,
            "mass": 0.0,
            "count": 1
          },
          {
            "bin": 3,
            "center": 0.2333,
            "acc": 0.27465,
            "conf": 0.25115,
            "mass": 0.00044,
            "count": 1227
          },
          {
            "bin": 4,
            "center": 0.3,
            "acc": 0.27174,
            "conf": 0.31011,
            "mass": 0.00591,
            "count": 16652
          },
          {
            "bin": 5,
            "center": 0.3667,
            "acc": 0.31185,
            "conf": 0.37225,
            "mass": 0.02207,
            "count": 62216
          },
          {
            "bin": 6,
            "center": 0.4333,
            "acc": 0.38565,
            "conf": 0.43813,
            "mass": 0.05869,
            "count": 165445
          },
          {
            "bin": 7,
            "center": 0.5,
            "acc": 0.43753,
            "conf": 0.50073,
            "mass": 0.10106,
            "count": 284894
          },
          {
            "bin": 8,
            "center": 0.5667,
            "acc": 0.45024,
            "conf": 0.56673,
            "mass": 0.10385,
            "count": 292762
          },
          {
            "bin": 9,
            "center": 0.6333,
            "acc": 0.46766,
            "conf": 0.63356,
            "mass": 0.10757,
            "count": 303247
          },
          {
            "bin": 10,
            "center": 0.7,
            "acc": 0.49795,
            "conf": 0.70029,
            "mass": 0.11219,
            "count": 316275
          },
          {
            "bin": 11,
            "center": 0.7667,
            "acc": 0.53401,
            "conf": 0.76721,
            "mass": 0.11973,
            "count": 337523
          },
          {
            "bin": 12,
            "center": 0.8333,
            "acc": 0.59348,
            "conf": 0.834,
            "mass": 0.13348,
            "count": 376279
          },
          {
            "bin": 13,
            "center": 0.9,
            "acc": 0.66925,
            "conf": 0.90021,
            "mass": 0.14789,
            "count": 416912
          },
          {
            "bin": 14,
            "center": 0.9667,
            "acc": 0.71509,
            "conf": 0.95701,
            "mass": 0.08713,
            "count": 245623
          }
        ]
      }
    }
  }
};

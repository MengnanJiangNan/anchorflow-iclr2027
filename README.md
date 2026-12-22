<div align="center">

# AnchorFlow

### Learning Anchor Placement for Faithful and Editable SVG Reconstruction

**Mengnan Jiang**<sup>1,2</sup> &emsp; **Christian Franke**<sup>1</sup> &emsp; **Michele Franco Adesso**<sup>1</sup> &emsp; **Antonio Haas**<sup>1</sup> &emsp; **Grace Li Zhang**<sup>2</sup>

<sup>1</sup> Mercedes-Benz AG &emsp; <sup>2</sup> Technical University of Darmstadt

[![ICLR 2027](https://img.shields.io/badge/ICLR-2027-000000?style=flat-square)](https://mengnanjiangnan.github.io/anchorflow-iclr2027/)
[![Project page](https://img.shields.io/badge/Project-page-0a6ed1?style=flat-square)](https://mengnanjiangnan.github.io/anchorflow-iclr2027/)
[![arXiv](https://img.shields.io/badge/arXiv-2605.19551-5f6468?style=flat-square)](https://arxiv.org/abs/2605.19551)
[![Code](https://img.shields.io/badge/Code-coming_soon-a3a8ad?style=flat-square&logo=github&logoColor=white)](#code)

<a href="https://mengnanjiangnan.github.io/anchorflow-iclr2027/"><img src="docs/img/film.gif" width="100%" alt="A kingfisher is drawn in lines and color. Then a nut and bolt drops from 335 anchors with AdaVec to 115 with AnchorFlow."></a>

<sub>The kingfisher is an illustration from Figure 1 of the paper. The nut and bolt shows real outputs. The full film and live demos are on the <a href="https://mengnanjiangnan.github.io/anchorflow-iclr2027/">project page</a>.</sub>

</div>

## Overview

Converting an image to vector graphics means choosing where one curve ends and the next begins. Too many of these anchors make a shape tedious to edit, and too few lose detail. AnchorFlow learns where to place them from SVGs drawn by designers, then fits Bézier curves between them to the outline in the image.

- **Accurate.** 99.52% mean IoU on 2,400 test shapes.
- **Compact.** 56.6% fewer anchors on average than AdaVec.
- **Easier to edit.** In a study with 18 people, edits took less median time and fewer actions than with AdaVec or LIVE results.

## Method

<div align="center"><img src="docs/img/pipeline.png" width="760" alt="Pipeline: field supervision trains AFNet, anchor supervision trains the decoder, and the predicted anchors guide curve reconstruction."></div>

1. **Anchor field.** AFNet predicts an image that combines the contour with peaks at likely segment junctions.
2. **Anchor decoder.** A small attention-based decoder reads AFNet's features and outputs anchor positions with scores.
3. **Curve reconstruction.** Cubic Béziers are fitted to the observed outline between consecutive anchors. Anchors that are not needed are merged away.
4. **Full images.** A decomposition step based on AdaVec separates the components. Each path is rebuilt, then the image is assembled and optimized.

## Results

Single paths, mean over 2,400 test shapes. *Perturbed* inputs have a rough boundary.

| Method | IoU, clean (%) | Anchors, clean | IoU, perturbed (%) | Anchors, perturbed | Time, clean (s) |
|---|---:|---:|---:|---:|---:|
| **AnchorFlow** | 99.521 | **9.53** | **97.687** | **12.55** | 0.836 |
| AdaVec | 99.254 | 21.95 | 94.992 | 36.89 | 9.65 |
| PolyFit | **99.664** | 32.43 | 95.697 | 130.71 | 81.65 |
| Potrace | 99.168 | 17.88 | 97.523 | 60.51 | 0.0146 |
| AutoTrace | 98.073 | 12.97 | 96.596 | 18.83 | 0.0711 |
| VTracer | 97.664 | 36.83 | 96.456 | 96.63 | **0.0036** |

Full images, mean over 100 images per dataset.

| Dataset | Method | Anchors | PSNR (dB) | SSIM | LPIPS |
|---|---|---:|---:|---:|---:|
| Noto Emoji | **AnchorFlow** | **176.49** | **37.32** | **0.9872** | **0.01298** |
| | AdaVec | 281.13 | 34.66 | 0.9787 | 0.02918 |
| Fluent Emoji | **AnchorFlow** | **70.27** | **41.89** | **0.9956** | **0.00558** |
| | AdaVec | 157.49 | 39.94 | 0.9949 | 0.00930 |
| HeisenVec | **AnchorFlow** | **892.11** | **28.25** | **0.9449** | **0.07206** |
| | AdaVec | 926.84 | 27.82 | 0.9408 | 0.07899 |

Bold marks the better of the two methods in this table. The [project page](https://mengnanjiangnan.github.io/anchorflow-iclr2027/) has all baselines. On HeisenVec, LIVE and VTracer are ahead of AnchorFlow on some quality metrics.

AnchorFlow is slower than tracing methods. Full-image results inherit errors from the decomposition step, and a misplaced anchor can distort fine detail.

## Code

**Code and pretrained weights are coming soon.** Watch this repository to hear when they arrive. Until then it holds the project page and the example results shown on it.

## Citation

```bibtex
@inproceedings{anchorflow2027,
  title     = {AnchorFlow: Learning Anchor Placement for Faithful and Editable SVG Reconstruction},
  author    = {Jiang, Mengnan and Franke, Christian and Adesso, Michele Franco and Haas, Antonio and Zhang, Grace Li},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027}
}
```

## License

No license has been granted for the page or the results yet. Third-party material keeps its own license, see [ASSETS.md](ASSETS.md).

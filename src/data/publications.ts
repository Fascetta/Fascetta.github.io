export type Publication = {
  title: string;
  statusOrVenue: string;
  authors: string[];
  year: number;
  links: {
    paper?: string;
    arxiv?: string;
    code?: string;
    project?: string;
    bibtex?: string;
  };
};

export const publications: Publication[] = [
  {
    title: "Robotic Policy Adaptation via Weight-Space Meta-Learning",
    statusOrVenue: "CoRL 2026 Workshop",
    authors: [
      "Christian Bianchi",
      "Siamak Yousefi",
      "Alessio Sampieri",
      "Andrea Roberti",
      "Luca Rigazio",
      "Fabio Galasso",
      "Luca Franco",
    ],
    year: 2026,
    links: {
      arxiv: "https://arxiv.org/abs/2606.07217",
      bibtex: `@misc{bianchi2026wizard,
  title={Robotic Policy Adaptation via Weight-Space Meta-Learning},
  author={Christian Bianchi and Siamak Yousefi and Alessio Sampieri and Andrea Roberti and Luca Rigazio and Fabio Galasso and Luca Franco},
  year={2026},
  eprint={2606.07217},
  archivePrefix={arXiv},
  primaryClass={cs.RO}
}`,
    },
  },
  {
    title: "Long-Horizon Compositional Manipulation via Meta-Network Dynamic Adaptation",
    statusOrVenue: "Preprint",
    authors: [
      "Christian Bianchi",
      "Mehdi Amlal",
      "Alessio Palma",
      "Matteo Gioia",
      "Edoardo Ensoli",
      "Alessio Sampieri",
      "Andrea Roberti",
      "Fabio Galasso",
      "Luca Franco",
    ],
    year: 2026,
    links: {
      arxiv: "https://arxiv.org/abs/2611.37211",
      project: "https://fascetta.github.io/SPELL/",
      bibtex: `@misc{bianchi2026spell,
  title={Long-horizon Compositional Manipulation via Meta-Network Dynamic Adaptation},
  author={Christian Bianchi and Mehdi Amlal and Alessio Palma and Matteo Gioia and Edoardo Ensoli and Alessio Sampieri and Andrea Roberti and Fabio Galasso and Luca Franco},
  year={2026},
  eprint={2611.37211},
  archivePrefix={arXiv},
  primaryClass={cs.RO}
}`,
    },
  },
  {
    title: "Quaternion Wavelet-Conditioned Diffusion Models for Image Super-Resolution",
    statusOrVenue: "IJCNN 2025 - Oral",
    authors: ["Luigi Sigillo", "Christian Bianchi", "Aurelio Uncini", "Danilo Comminiello"],
    year: 2025,
    links: {
      arxiv: "https://arxiv.org/abs/2505.00334",
      code: "https://www.github.com/Fascetta/ResQu",
      bibtex: `@misc{sigillo2025resqu,
  title={Quaternion Wavelet-Conditioned Diffusion Models for Image Super-Resolution},
  author={Luigi Sigillo and Christian Bianchi and Aurelio Uncini and Danilo Comminiello},
  year={2025},
  eprint={2505.00334},
  archivePrefix={arXiv},
  primaryClass={cs.CV}
}`,
    },
  },
  {
    title: "Calibrating Neural Networks via Radius Regularization",
    statusOrVenue: "B.Sc. Thesis 2024",
    authors: ["Christian Bianchi"],
    year: 2024,
    links: {
      code: "https://github.com/Fascetta/Radius-Regularization",
    },
  },
];

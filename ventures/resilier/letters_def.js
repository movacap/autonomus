// Résilier Facile — lettres de résiliation pour consommateurs (Québec). Information juridique générale.
window.LETTERS_DEF = {
  sendBy: "PAR COURRIER RECOMMANDÉ OU PAR COURRIEL AVEC ACCUSÉ DE RÉCEPTION",
  common: [
    { key: "sender_name", label: "Votre nom complet (titulaire du contrat)", max: 120, required: true },
    { key: "sender_address", label: "Votre adresse", max: 250, required: true, multiline: true },
    { key: "sender_contact", label: "Votre téléphone ou courriel (facultatif)", max: 120 },
    { key: "recipient_name", label: "Nom de l'entreprise", max: 150, required: true },
    { key: "recipient_address", label: "Adresse ou courriel du service à la clientèle", max: 250, required: true, multiline: true },
    { key: "city", label: "Ville où vous signez", max: 80, required: true },
    { key: "account", label: "Numéro de client, de membre ou de contrat", max: 80, required: true },
    { key: "facts", label: "Précisions à ajouter (facultatif)", max: 1000, multiline: true, rows: 4 }
  ],
  closing: [
    "Je vous demande de me confirmer par écrit la résiliation et la date de fin de toute facturation, et de cesser tout prélèvement à compter de cette date.",
    "Veuillez agréer, Madame, Monsieur, mes salutations distinguées."
  ],
  types: {
    gym: {
      title: "Abonnement de gym, cours ou soins (service à exécution successive)",
      short: "Centre d'entraînement, cours, école de langue, soins esthétiques, amaigrissement, agence de rencontre.",
      fields: [
        { key: "contract_date", label: "Date de signature du contrat", max: 40, required: true },
        { key: "service", label: "Service (ex. abonnement annuel au centre d'entraînement)", max: 150, required: true }
      ],
      subject: "Résiliation du contrat no {account} — {service}",
      body: [
        "Le {contract_date}, j'ai conclu avec vous un contrat pour le service suivant : {service}.",
        "Par la présente, et conformément à la Loi sur la protection du consommateur (articles 193 et suivants), je résilie ce contrat, avec effet à la date de réception du présent avis.",
        "Je vous rappelle que, si le service a commencé, vous ne pouvez exiger que le prix des services effectivement fournis et, au plus, une pénalité ne pouvant excéder la moins élevée des sommes suivantes : 50 $ ou 10 % du prix des services non fournis. Si le service n'a pas commencé, la résiliation se fait sans frais ni pénalité. Toute somme payée en trop doit m'être remboursée.",
        "{facts}"
      ]
    },
    telecom: {
      title: "Cellulaire, internet ou télévision",
      short: "Résilier un forfait de téléphonie, d'internet ou de câble, même en cours de contrat.",
      fields: [
        { key: "service", label: "Service (ex. forfait cellulaire, internet résidentiel)", max: 150, required: true },
        { key: "end_date", label: "Date de résiliation souhaitée (ou « dès réception »)", max: 40, required: true, default: "dès réception du présent avis" }
      ],
      subject: "Avis de résiliation — {service} — compte no {account}",
      body: [
        "Par la présente, je vous avise que je résilie le contrat de service suivant : {service}, associé au compte no {account}. La résiliation prend effet {end_date}.",
        "La Loi sur la protection du consommateur permet au consommateur de résilier en tout temps un contrat de service de téléphonie, d'internet ou de télévision au moyen d'un avis au commerçant ; les frais de résiliation qui peuvent être exigés sont limités par la loi.",
        "{facts}",
        "Je vous demande de m'indiquer, le cas échéant, le montant exact des frais applicables et la façon de retourner tout équipement vous appartenant."
      ]
    },
    abonnement: {
      title: "Autre abonnement ou service récurrent",
      short: "Magazine, boîte d'abonnement, logiciel, alarme, entretien : mettre fin à un service récurrent.",
      fields: [
        { key: "service", label: "Abonnement ou service concerné", max: 150, required: true },
        { key: "end_date", label: "Date de fin souhaitée", max: 40, required: true, default: "dès réception du présent avis" }
      ],
      subject: "Résiliation de l'abonnement — {service} — no {account}",
      body: [
        "Par la présente, je vous avise que je mets fin à l'abonnement suivant : {service} (no {account}), avec effet {end_date}.",
        "{facts}",
        "À compter de cette date, je ne consens plus à aucun renouvellement, ni à aucune facturation ou livraison supplémentaire."
      ]
    },
    prelevements: {
      title: "Arrêter des prélèvements automatiques",
      short: "Révoquer l'autorisation de débits préautorisés (prélèvements bancaires) accordée à une entreprise.",
      fields: [
        { key: "bank_ref", label: "Compte bancaire concerné (ex. institution et 4 derniers chiffres)", max: 120, required: true },
        { key: "amount", label: "Montant habituel du prélèvement ($)", max: 20, required: true, type: "amount" }
      ],
      subject: "Révocation de l'autorisation de débits préautorisés — no {account}",
      body: [
        "Par la présente, je révoque l'autorisation de débits préautorisés que je vous avais accordée pour le compte no {account}, prélevés sur le compte bancaire suivant : {bank_ref} (montant habituel : {amount} $).",
        "Je vous demande de cesser immédiatement tout prélèvement sur ce compte bancaire.",
        "{facts}",
        "Je conserve une copie de la présente et j'en informe également mon institution financière."
      ],
      closing: ["Veuillez me confirmer par écrit l'arrêt des prélèvements.", "Veuillez agréer, Madame, Monsieur, mes salutations distinguées."]
    }
  }
};

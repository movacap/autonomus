// Bail Express — lettres de locataires (Québec). Information juridique générale.
window.LETTERS_DEF = {
  sendBy: "PAR COURRIER RECOMMANDÉ OU REMISE EN MAIN PROPRE",
  common: [
    { key: "sender_name", label: "Votre nom complet (locataire)", max: 120, required: true },
    { key: "sender_address", label: "Adresse du logement loué", max: 250, required: true, multiline: true },
    { key: "sender_contact", label: "Votre téléphone ou courriel (facultatif)", max: 120 },
    { key: "recipient_name", label: "Nom du propriétaire ou du gestionnaire", max: 150, required: true },
    { key: "recipient_address", label: "Adresse du propriétaire", max: 250, required: true, multiline: true },
    { key: "city", label: "Ville où vous signez", max: 80, required: true },
    { key: "facts", label: "Précisions à ajouter (facultatif)", max: 1200, multiline: true, rows: 4 }
  ],
  closing: ["Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées."],
  types: {
    refus_augmentation: {
      title: "Refuser une augmentation de loyer",
      short: "Vous avez reçu un avis de hausse de loyer et vous la refusez, tout en restant dans le logement.",
      fields: [
        { key: "notice_date", label: "Date à laquelle vous avez reçu l'avis de modification", max: 40, required: true },
        { key: "lease_end", label: "Date de fin du bail actuel", max: 40, required: true },
        { key: "current_rent", label: "Loyer mensuel actuel ($)", max: 20, required: true, type: "amount" },
        { key: "proposed_rent", label: "Loyer proposé ($)", max: 20, required: true, type: "amount" }
      ],
      subject: "Refus de la modification du bail — logement situé au {sender_address}",
      body: [
        "J'accuse réception, le {notice_date}, de votre avis de modification du bail du logement mentionné ci-dessus, qui prévoit de faire passer le loyer de {current_rent} $ à {proposed_rent} $ par mois à compter du renouvellement du bail se terminant le {lease_end}.",
        "Par la présente, et conformément à l'article 1945 du Code civil du Québec, je vous avise que je refuse la modification proposée. Je ne quitte pas le logement : je demeure locataire et mon bail sera reconduit.",
        "Je vous rappelle qu'en cas de refus, il vous appartient, si vous souhaitez maintenir la modification, de vous adresser au Tribunal administratif du logement dans le mois suivant la réception de la présente afin qu'il fixe le loyer ; à défaut, le bail est reconduit aux mêmes conditions.",
        "{facts}"
      ]
    },
    non_renouvellement: {
      title: "Avis de non-renouvellement (je quitte le logement)",
      short: "Vous déménagez à la fin du bail et devez en aviser votre propriétaire dans les délais.",
      fields: [
        { key: "lease_end", label: "Date de fin du bail", max: 40, required: true }
      ],
      subject: "Avis de non-reconduction du bail — logement situé au {sender_address}",
      body: [
        "Par la présente, je vous avise, conformément à l'article 1946 du Code civil du Québec, que je ne reconduirai pas le bail du logement mentionné ci-dessus et que je quitterai les lieux à la fin du bail, soit le {lease_end}.",
        "Je vous remercie de m'indiquer les modalités de la remise des clés et, le cas échéant, de l'inspection du logement. Je collaborerai pour permettre les visites de futurs locataires, conformément à la loi, moyennant un préavis de 24 heures.",
        "{facts}"
      ]
    },
    reparations: {
      title: "Demande de réparations au propriétaire",
      short: "Moisissure, chauffage, infiltration, électroménager fourni brisé : demande écrite et délai.",
      fields: [
        { key: "problem", label: "Problème à réparer (ex. infiltration d'eau dans la salle de bain)", max: 250, required: true },
        { key: "since", label: "Depuis quand ? (date)", max: 40, required: true },
        { key: "delay", label: "Délai accordé (jours)", max: 3, required: true, default: "10" }
      ],
      subject: "Demande de réparations — {problem}",
      body: [
        "Je vous informe que le logement que je loue présente le problème suivant, et ce, depuis le {since} : {problem}.",
        "{facts}",
        "En vertu des articles 1854 et 1864 du Code civil du Québec, le locateur est tenu de procurer au locataire la jouissance paisible du logement et d'y faire toutes les réparations nécessaires, autres que les menues réparations d'entretien.",
        "Je vous demande donc d'effectuer les réparations requises dans un délai de {delay} jours suivant la réception de la présente. À défaut, je me réserve le droit d'exercer les recours prévus par la loi, notamment devant le Tribunal administratif du logement."
      ]
    },
    sous_location: {
      title: "Demande de sous-location ou de cession de bail",
      short: "Vous voulez partir avant la fin du bail : demande écrite au propriétaire (réponse sous 15 jours).",
      fields: [
        { key: "mode", label: "Cession du bail ou sous-location ?", max: 40, required: true, default: "cession du bail" },
        { key: "new_tenant", label: "Nom de la personne proposée", max: 150, required: true },
        { key: "new_tenant_info", label: "Coordonnées de la personne proposée", max: 200, required: true },
        { key: "start", label: "Date de prise d'effet souhaitée", max: 40, required: true }
      ],
      subject: "Avis d'intention — {mode} du logement situé au {sender_address}",
      body: [
        "Par la présente, conformément aux articles 1870 et 1871 du Code civil du Québec, je vous avise de mon intention de procéder à une {mode} du logement mentionné ci-dessus, à compter du {start}, en faveur de la personne suivante : {new_tenant} ({new_tenant_info}).",
        "{facts}",
        "Je vous rappelle que vous ne pouvez refuser votre consentement sans motif sérieux et que, si vous refusez, vous devez m'indiquer vos motifs dans les 15 jours suivant la réception de la présente ; à défaut, vous serez réputé avoir consenti."
      ]
    }
  }
};

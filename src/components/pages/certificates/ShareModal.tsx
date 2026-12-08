import { ExternalLink, Mail, Share2 } from "lucide-react";
import { FacebookIcon, LinkedinIcon, WhatsAppIcon, XIcon } from "@/components/site/icons";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SITE_LINK } from "@/data/site";

interface ShareCertificateDialogProps {
  certificateNumber: string;
  issuedAt: string;
  trainingTitle: string;
  onClose: () => void;
}

export function ShareCertificateDialog({
  certificateNumber,
  issuedAt,
  trainingTitle,
  onClose,
}: ShareCertificateDialogProps) {
  const verificationUrl = `${SITE_LINK.landingUrl}/verify-certificate/${encodeURIComponent(certificateNumber)}`;
  const shareText = `Je partage mon certificat de formation « ${trainingTitle} ». Vérifiez-le ici : ${verificationUrl}`;
  const shareUrl = encodeURIComponent(verificationUrl);
  const encodedText = encodeURIComponent(shareText);
  const issuedDate = new Date(issuedAt);
  const linkedInUrl = new URL("https://www.linkedin.com/profile/add");
  linkedInUrl.searchParams.set("startTask", "CERTIFICATION_NAME");
  linkedInUrl.searchParams.set("name", trainingTitle);
  linkedInUrl.searchParams.set("organizationName", "STAF PRINT CENTER");
  linkedInUrl.searchParams.set("certId", certificateNumber);
  linkedInUrl.searchParams.set("certUrl", verificationUrl);

  if (!Number.isNaN(issuedDate.getTime())) {
    linkedInUrl.searchParams.set("issueYear", String(issuedDate.getFullYear()));
    linkedInUrl.searchParams.set("issueMonth", String(issuedDate.getMonth() + 1));
  }

  const shareOptions = [
    {
      label: "Facebook",
      icon: FacebookIcon,
      href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
    },
    {
      label: "LinkedIn",
      icon: LinkedinIcon,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
    },
    {
      label: "E-mail",
      icon: Mail,
      href: `mailto:?subject=${encodeURIComponent(`Mon certificat : ${trainingTitle}`)}&body=${encodedText}`,
    },
    {
      label: "WhatsApp",
      icon: WhatsAppIcon,
      href: `https://wa.me/?text=${encodedText}`,
    },
    {
      label: "Twitter",
      icon: XIcon,
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`Je partage mon certificat de formation « ${trainingTitle} ».`)}&url=${shareUrl}`,
    },
  ];

  const openShareOption = (href: string) => {
    if (href.startsWith("mailto:")) {
      window.location.assign(href);
      return;
    }

    window.open(href, "_blank", "noopener,noreferrer");
  };

  const shareWithBrowser = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Mon certificat : ${trainingTitle}`,
          text: `Vérifiez mon certificat de formation « ${trainingTitle} »`,
          url: verificationUrl,
        });
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          toast.error("Impossible de partager le certificat.");
        }
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(verificationUrl);
      toast.success("Lien de vérification copié.");
    } catch {
      toast.error("Le partage natif n’est pas disponible et le lien n’a pas pu être copié.");
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Partager le certificat</DialogTitle>
          <DialogDescription>
            Partagez le lien public pour permettre à chacun de vérifier ce certificat.
          </DialogDescription>
        </DialogHeader>

        <p className="break-all rounded-md bg-muted/50 p-3 font-mono text-xs">{verificationUrl}</p>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {shareOptions.map(({ label, icon: Icon, href }) => (
            <Button key={label} variant="outline" size="sm" onClick={() => openShareOption(href)}>
              <Icon className="h-4 w-4" />
              {label}
            </Button>
          ))}
          <Button variant="outline" size="sm" onClick={shareWithBrowser}>
            <Share2 className="h-4 w-4" />
            Voir plus
          </Button>
        </div>

        <Button onClick={() => openShareOption(linkedInUrl.toString())}>
          <LinkedinIcon className="h-4 w-4" />
          Ajouter sur LinkedIn
          <ExternalLink className="h-3.5 w-3.5" />
        </Button>
      </DialogContent>
    </Dialog>
  );
}

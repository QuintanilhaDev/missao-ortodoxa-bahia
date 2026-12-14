.class public Lbr/com/missaoortodoxabahia/app/Dl;
.super Ljava/lang/Object;
.implements Landroid/webkit/DownloadListener;

# Downloads (fontes e agenda .ics) são entregues ao aparelho.

.field private a:Landroid/app/Activity;

.method public constructor <init>(Landroid/app/Activity;)V
    .locals 0
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lbr/com/missaoortodoxabahia/app/Dl;->a:Landroid/app/Activity;
    return-void
.end method

.method public onDownloadStart(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;J)V
    .locals 1
    iget-object v0, p0, Lbr/com/missaoortodoxabahia/app/Dl;->a:Landroid/app/Activity;
    invoke-static {v0, p1}, Lbr/com/missaoortodoxabahia/app/MainActivity;->open(Landroid/app/Activity;Ljava/lang/String;)V
    return-void
.end method

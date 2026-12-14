.class public Lbr/com/missaoortodoxabahia/app/Client;
.super Landroid/webkit/WebViewClient;

# Páginas da plataforma ficam no app; arquivos e endereços de fora abrem no aparelho.

.field private a:Landroid/app/Activity;

.method public constructor <init>(Landroid/app/Activity;)V
    .locals 0
    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V
    iput-object p1, p0, Lbr/com/missaoortodoxabahia/app/Client;->a:Landroid/app/Activity;
    return-void
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Ljava/lang/String;)Z
    .locals 1
    const-string v0, "https://quintanilhadev.github.io/missao-ortodoxa-bahia/"
    invoke-virtual {p2, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :fora
    const-string v0, ".ics"
    invoke-virtual {p2, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-nez v0, :fora
    const-string v0, ".pdf"
    invoke-virtual {p2, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z
    move-result v0
    if-nez v0, :fora
    const/4 v0, 0x0
    return v0
    :fora
    iget-object v0, p0, Lbr/com/missaoortodoxabahia/app/Client;->a:Landroid/app/Activity;
    invoke-static {v0, p2}, Lbr/com/missaoortodoxabahia/app/MainActivity;->open(Landroid/app/Activity;Ljava/lang/String;)V
    const/4 v0, 0x1
    return v0
.end method

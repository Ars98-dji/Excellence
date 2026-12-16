<?php

namespace App\Mail;

use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\MessageConverter;

/** Sends mail through Brevo's HTTP API (https://developers.brevo.com/reference/sendtransacemail). */
class BrevoTransport extends AbstractTransport
{
    public function __construct(private readonly string $apiKey)
    {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        $email = MessageConverter::toEmail($message->getOriginalMessage());
        $from = $email->getFrom()[0];
        $people = fn (array $addresses) => array_map(fn (Address $a) => array_filter(['email' => $a->getAddress(), 'name' => $a->getName()]), $addresses);

        $response = Http::withHeaders(['api-key' => $this->apiKey])->acceptJson()->asJson()->timeout(20)
            ->post('https://api.brevo.com/v3/smtp/email', array_filter([
                'sender' => array_filter(['email' => $from->getAddress(), 'name' => $from->getName()]),
                'to' => $people($email->getTo()),
                'replyTo' => ($email->getReplyTo()[0] ?? null) ? ['email' => $email->getReplyTo()[0]->getAddress()] : null,
                'subject' => $email->getSubject(),
                'htmlContent' => $email->getHtmlBody(),
                'textContent' => $email->getTextBody(),
            ]));

        if ($response->failed()) {
            throw new TransportException('Brevo: '.$response->status().' '.$response->json('message', $response->body()));
        }
    }

    public function __toString(): string
    {
        return 'brevo+api://default';
    }
}
